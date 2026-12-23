import { Elysia, t } from 'elysia'
import { and, asc, desc, eq, gte, inArray, sql } from 'drizzle-orm'
import { db } from '../db/client'
import { orderLines, orders, species } from '../db/schema'
import { env } from 'cloudflare:workers'
import { isAdmin } from '../lib/auth'
import { invalidateCatalogue } from '../lib/cache'
import { photoUrl } from '../lib/photos-url'
import { returnUnits } from '../lib/holds'
import { loadSpecies } from './catalogue'

const refused = { error: 'unauthorized' } as const

type OrderStatus = 'requested' | 'confirmed' | 'rejected' | 'ready' | 'collected' | 'delivered' | 'cancelled'

// An order only moves forward, and a pickup is never "delivered". Everything else is refused
// so the queue cannot be walked backwards by a double click.
function nextStatuses(current: OrderStatus, fulfilment: 'pickup' | 'delivery'): OrderStatus[] {
  if (current === 'confirmed') return ['ready', 'cancelled']
  if (current === 'ready') return fulfilment === 'pickup' ? ['collected', 'cancelled'] : ['delivered', 'cancelled']
  return []
}

// Jakarta is UTC+7 with no daylight saving, so the shop's day boundary is a fixed offset.
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000
const DAY_MS = 86_400_000

function jakartaDayStart(now: number): number {
  const shifted = now + JAKARTA_OFFSET_MS
  return shifted - (shifted % DAY_MS) - JAKARTA_OFFSET_MS
}

function jakartaDayKey(epochMs: number): string {
  return new Date(epochMs + JAKARTA_OFFSET_MS).toISOString().slice(0, 10)
}

// Money exists once a human has committed to the stems, never while a bouquet is only a request.
const COMMITTED = ['confirmed', 'ready', 'collected', 'delivered'] as const

const LOW_STOCK = 3
const TREND_DAYS = 14

export const adminRoutes = new Elysia({ prefix: '/admin' })
  .onBeforeHandle(({ request, status }) => {
    if (!isAdmin(request)) return status(401, refused)
  })
  .get('/overview', async () => {
    const now = Date.now()
    const todayStart = jakartaDayStart(now)
    const weekStart = todayStart - 6 * DAY_MS
    const monthStart = todayStart - 29 * DAY_MS
    const trendStart = todayStart - (TREND_DAYS - 1) * DAY_MS

    const revenue = sql`coalesce(${orders.finalPrice}, ${orders.estimate})`
    const committed = inArray(orders.status, [...COMMITTED])

    const [moneyRows, statusRows, trendRows, speciesRows] = await Promise.all([
      db()
        .select({
          todayRevenue: sql<number>`coalesce(sum(case when ${orders.createdAt} >= ${todayStart} then ${revenue} end), 0)`,
          todayOrders: sql<number>`count(case when ${orders.createdAt} >= ${todayStart} then 1 end)`,
          weekRevenue: sql<number>`coalesce(sum(case when ${orders.createdAt} >= ${weekStart} then ${revenue} end), 0)`,
          weekOrders: sql<number>`count(case when ${orders.createdAt} >= ${weekStart} then 1 end)`,
          monthRevenue: sql<number>`coalesce(sum(case when ${orders.createdAt} >= ${monthStart} then ${revenue} end), 0)`,
          monthOrders: sql<number>`count(case when ${orders.createdAt} >= ${monthStart} then 1 end)`,
          allRevenue: sql<number>`coalesce(sum(${revenue}), 0)`,
          allOrders: sql<number>`count(*)`,
        })
        .from(orders)
        .where(committed),
      db()
        .select({
          status: orders.status,
          count: sql<number>`count(*)`,
          estimate: sql<number>`coalesce(sum(${orders.estimate}), 0)`,
        })
        .from(orders)
        .groupBy(orders.status),
      db()
        .select({
          day: sql<string>`date(${orders.createdAt} / 1000, 'unixepoch', '+7 hours')`,
          revenue: sql<number>`coalesce(sum(${revenue}), 0)`,
          count: sql<number>`count(*)`,
        })
        .from(orders)
        .where(and(committed, gte(orders.createdAt, trendStart)))
        .groupBy(sql`date(${orders.createdAt} / 1000, 'unixepoch', '+7 hours')`)
        .orderBy(sql`date(${orders.createdAt} / 1000, 'unixepoch', '+7 hours')`),
      db().select().from(species).orderBy(asc(species.sort)),
    ])

    const money = moneyRows[0] ?? {
      todayRevenue: 0,
      todayOrders: 0,
      weekRevenue: 0,
      weekOrders: 0,
      monthRevenue: 0,
      monthOrders: 0,
      allRevenue: 0,
      allOrders: 0,
    }

    const statusCounts = { requested: 0, confirmed: 0, rejected: 0, ready: 0, collected: 0, delivered: 0, cancelled: 0 }
    let pendingValue = 0
    for (const row of statusRows) {
      statusCounts[row.status] = row.count
      if (row.status === 'requested') pendingValue = row.estimate
    }

    // The strip needs every day, including the ones with nothing, or the gap reads as a bug.
    const byDay = new Map(trendRows.map((row) => [row.day, row]))
    const days = Array.from({ length: TREND_DAYS }, (_, index) => {
      const start = trendStart + index * DAY_MS
      const key = jakartaDayKey(start)
      const row = byDay.get(key)
      return { day: key, revenue: row?.revenue ?? 0, orders: row?.count ?? 0 }
    })

    const low = speciesRows
      .filter((row) => row.unitsInStock <= LOW_STOCK)
      .map((row) => ({
        id: row.id,
        name: row.name,
        unitsInStock: row.unitsInStock,
        unitType: row.unitType,
      }))

    return {
      money: {
        today: { revenue: money.todayRevenue, orders: money.todayOrders },
        week: { revenue: money.weekRevenue, orders: money.weekOrders },
        month: { revenue: money.monthRevenue, orders: money.monthOrders },
        all: { revenue: money.allRevenue, orders: money.allOrders },
        average: money.allOrders > 0 ? Math.round(money.allRevenue / money.allOrders) : 0,
      },
      pending: { count: statusCounts.requested, value: pendingValue },
      statusCounts,
      days,
      stock: {
        value: speciesRows.reduce((sum, row) => sum + row.unitsInStock * row.pricePerUnit, 0),
        species: speciesRows.length,
        low,
      },
    }
  })
  .get('/species', () => loadSpecies())
  .get(
    '/orders',
    async ({ query }) => {
    // Overnight requests are the ones with the least time left, so they come first and the
    // earliest ask leads within them. Every other filter stays newest first.
    const rows =
      query.status === 'requested'
        ? await db()
            .select()
            .from(orders)
            .where(eq(orders.status, 'requested'))
            .orderBy(desc(orders.afterHours), asc(orders.createdAt))
        : query.status
          ? await db().select().from(orders).where(eq(orders.status, query.status)).orderBy(desc(orders.createdAt))
          : await db().select().from(orders).orderBy(desc(orders.createdAt)).limit(50)

    return rows.map((order) => ({
      ref: order.ref,
      buyerName: order.buyerName,
      phone: order.phone,
      status: order.status,
      fulfilment: order.fulfilment,
      estimate: order.estimate,
      finalPrice: order.finalPrice,
      slots: order.slots.length,
      createdAt: order.createdAt,
      afterHours: order.afterHours,
      pickupFrom: order.pickupFrom,
      pickupTo: order.pickupTo,
      heldUntil: order.heldUntil,
      hasPhoto: order.photoKey !== null,
    }))
    },
    {
      query: t.Object({
        status: t.Optional(
          t.Union([
            t.Literal('requested'),
            t.Literal('confirmed'),
            t.Literal('rejected'),
            t.Literal('ready'),
            t.Literal('collected'),
            t.Literal('delivered'),
            t.Literal('cancelled'),
          ]),
        ),
      }),
    },
  )
  .get('/orders/:ref', async ({ params, status, request }) => {
    const [order] = await db().select().from(orders).where(eq(orders.ref, params.ref))
    if (!order) return status(404, { error: 'order not found' })

    const lines = await db().select().from(orderLines).where(eq(orderLines.orderId, order.id))

    return {
      ref: order.ref,
      buyerName: order.buyerName,
      phone: order.phone,
      note: order.note,
      status: order.status,
      fulfilment: order.fulfilment,
      slots: order.slots,
      estimate: order.estimate,
      finalPrice: order.finalPrice,
      readyAt: order.readyAt,
      pickupFrom: order.pickupFrom,
      pickupTo: order.pickupTo,
      heldUntil: order.heldUntil,
      afterHours: order.afterHours,
      photoUrl: photoUrl(request, order.photoKey),
      staffNote: order.staffNote,
      createdAt: order.createdAt,
      lines,
    }
  })
  // Confirming is when a human commits to the stems, but the stock already moved when the
  // buyer sent the request, so this only records the decision.
  .post(
    '/orders/:ref/confirm',
    async ({ params, body, status }) => {
      const [order] = await db().select().from(orders).where(eq(orders.ref, params.ref))
      if (!order) return status(404, { error: 'order not found' })
      if (order.status !== 'requested') return status(409, { error: `already ${order.status}` })

      // The stems left the shelf when the buyer sent the request, so confirming must not take
      // them again. Clearing heldUntil is what turns a hold into a sale.
      await db()
        .update(orders)
        .set({
          status: 'confirmed',
          finalPrice: body.finalPrice,
          readyAt: body.readyAt,
          heldUntil: null,
          staffNote: body.staffNote ?? null,
          updatedAt: Date.now(),
        })
        .where(eq(orders.id, order.id))

      return { ref: order.ref, status: 'confirmed' as const, finalPrice: body.finalPrice, readyAt: body.readyAt }
    },
    {
      body: t.Object({
        finalPrice: t.Integer({ minimum: 0 }),
        readyAt: t.Integer({ minimum: 0 }),
        staffNote: t.Optional(t.String({ maxLength: 500 })),
      }),
    },
  )
  .post(
    '/orders/:ref/reject',
    async ({ params, body, status }) => {
      const [order] = await db().select().from(orders).where(eq(orders.ref, params.ref))
      if (!order) return status(404, { error: 'order not found' })
      if (order.status !== 'requested') return status(409, { error: `already ${order.status}` })

      const lines = await db().select().from(orderLines).where(eq(orderLines.orderId, order.id))

      await db()
        .update(orders)
        .set({ status: 'rejected', heldUntil: null, staffNote: body.staffNote, updatedAt: Date.now() })
        .where(eq(orders.id, order.id))

      await returnUnits(lines, Date.now())

      return { ref: order.ref, status: 'rejected' as const }
    },
    {
      body: t.Object({
        staffNote: t.String({ minLength: 1, maxLength: 500 }),
        // The stand-in the florist offers instead, if any.
        substituteSpeciesId: t.Optional(t.String()),
      }),
    },
  )
  // After confirm, the order only moves forward: ready, then collected or delivered.
  .post(
    '/orders/:ref/status',
    async ({ params, body, status }) => {
      const [order] = await db().select().from(orders).where(eq(orders.ref, params.ref))
      if (!order) return status(404, { error: 'order not found' })

      if (!nextStatuses(order.status, order.fulfilment).includes(body.status)) {
        return status(409, { error: `cannot go from ${order.status} to ${body.status}` })
      }

      await db()
        .update(orders)
        .set({
          status: body.status,
          heldUntil: body.status === 'cancelled' ? null : order.heldUntil,
          staffNote: body.staffNote ?? order.staffNote,
          updatedAt: Date.now(),
        })
        .where(eq(orders.id, order.id))

      // A cancelled order's stems go back, whether they were held or already sold.
      if (body.status === 'cancelled') {
        const lines = await db().select().from(orderLines).where(eq(orderLines.orderId, order.id))
        await returnUnits(lines, Date.now())
      }

      return { ref: order.ref, status: body.status }
    },
    {
      body: t.Object({
        status: t.Union([t.Literal('ready'), t.Literal('collected'), t.Literal('delivered'), t.Literal('cancelled')]),
        staffNote: t.Optional(t.String({ maxLength: 500 })),
      }),
    },
  )
  .patch(
    '/species/:id/stock',
    async ({ params, body, status }) => {
      const result = await db()
        .update(species)
        .set({
          unitsInStock: body.unitsInStock,
          ...(body.reserve === undefined ? {} : { reserve: body.reserve }),
          updatedAt: Date.now(),
        })
        .where(eq(species.id, params.id))
        .returning({ id: species.id })

      if (result.length === 0) return status(404, { error: 'species not found' })

      await invalidateCatalogue()
      return { id: params.id, unitsInStock: body.unitsInStock, reserve: body.reserve ?? null }
    },
    {
      body: t.Object({
        unitsInStock: t.Integer({ minimum: 0, maximum: 9999 }),
        reserve: t.Optional(t.Integer({ minimum: 0, maximum: 9999 })),
      }),
    },
  )
  // The finished bunch, photographed before the buyer arrives.
  .put('/orders/:ref/photo', async ({ params, request, status }) => {
    const [order] = await db().select().from(orders).where(eq(orders.ref, params.ref))
    if (!order) return status(404, { error: 'order not found' })

    const contentType = request.headers.get('content-type') ?? ''
    const extension = contentType === 'image/png' ? 'png' : contentType === 'image/jpeg' ? 'jpg' : null
    if (!extension) return status(415, { error: 'send image/png or image/jpeg' })

    const bytes = await request.arrayBuffer()
    if (bytes.byteLength === 0) return status(422, { error: 'empty body' })
    if (bytes.byteLength > 5 * 1024 * 1024) return status(413, { error: 'photo must be under 5 MB' })

    const key = `orders/${order.ref}/${Date.now()}.${extension}`
    await env.PHOTOS.put(key, bytes, { httpMetadata: { contentType } })

    await db().update(orders).set({ photoKey: key, updatedAt: Date.now() }).where(eq(orders.id, order.id))

    return { ref: order.ref, photoUrl: photoUrl(request, key) }
  })
  .put('/species/:id/photo', async ({ params, request, status }) => {
    const contentType = request.headers.get('content-type') ?? ''
    const extension = contentType === 'image/png' ? 'png' : contentType === 'image/jpeg' ? 'jpg' : null
    if (!extension) return status(415, { error: 'send image/png or image/jpeg' })

    const bytes = await request.arrayBuffer()
    if (bytes.byteLength === 0) return status(422, { error: 'empty body' })
    if (bytes.byteLength > 5 * 1024 * 1024) return status(413, { error: 'photo must be under 5 MB' })

    const key = `species/${params.id}.${extension}`
    await env.PHOTOS.put(key, bytes, { httpMetadata: { contentType } })

    const result = await db()
      .update(species)
      .set({ photoKey: key, updatedAt: Date.now() })
      .where(eq(species.id, params.id))
      .returning({ id: species.id })

    if (result.length === 0) return status(404, { error: 'species not found' })

    await invalidateCatalogue()
    return { id: params.id, photoUrl: `/api/photos/${key}` }
  })
