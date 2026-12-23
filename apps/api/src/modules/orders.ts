import { Elysia, t } from 'elysia'
import { and, eq, gte, sql } from 'drizzle-orm'
import { db } from '../db/client'
import { orderLines, orders, presets, species } from '../db/schema'
import { orderRef, randomToken } from '../lib/auth'
import { invalidateCatalogue } from '../lib/cache'
import { returnUnits } from '../lib/holds'
import { photoUrl } from '../lib/photos-url'
import { quoteSlots, type Slot } from '../lib/pricing'
import { hoursFromEnv, isOpen, windowsAfter } from '../lib/shop-hours'

const slotSchema = t.Object({
  speciesId: t.String({ minLength: 1 }),
  color: t.String({ minLength: 1 }),
})

export const orderRoutes = new Elysia({ prefix: '/orders' })
  .post(
    '/',
    async ({ body, status }) => {
      const rows = await db().select().from(species)

      let slots: Slot[] = body.slots ?? []
      // A preset is a product with its own price; a custom bouquet is quoted from stems.
      let presetPrice: number | null = null

      if (body.presetId) {
        const [preset] = await db().select().from(presets).where(eq(presets.id, body.presetId))
        if (!preset) return status(404, { error: 'preset not found' })
        slots = preset.slots
        presetPrice = preset.price
      }

      if (slots.length === 0) return status(422, { error: 'no stems in this bouquet' })

      const unknown = slots.filter((slot) => !rows.some((row) => row.id === slot.speciesId))
      if (unknown.length > 0) {
        return status(422, { error: 'unknown species', speciesIds: [...new Set(unknown.map((s) => s.speciesId))] })
      }

      const now = Date.now()
      const hours = hoursFromEnv()
      const offered = windowsAfter(now, 4, hours)
      // The window is chosen from the ones the shop can staff. A buyer cannot post a hold
      // that runs to a time nobody is in the shop.
      const chosen = body.pickupFrom
        ? offered.find((window) => window.from === body.pickupFrom)
        : offered[0]

      if (!chosen) return status(409, { error: 'no collection window available' })

      const quote = quoteSlots(rows, slots)
      if (quote.shortage.length > 0) {
        return status(409, { error: 'not enough stock', shortage: quote.shortage })
      }

      // Take the stems now, conditionally, so two buyers cannot both hold the last bunch.
      // Anything already taken in this request is put back if a later line fails.
      const taken: { speciesId: string; units: number }[] = []

      for (const line of quote.lines) {
        const result = await db()
          .update(species)
          .set({ unitsInStock: sql`${species.unitsInStock} - ${line.units}` })
          .where(
            and(
              eq(species.id, line.speciesId),
              gte(species.unitsInStock, sql`${line.units} + ${species.reserve}`),
            ),
          )
          .returning({ id: species.id })

        if (result.length === 0) {
          if (taken.length > 0) await returnUnits(taken, now)
          return status(409, {
            error: 'not enough stock',
            shortage: [
              {
                speciesId: line.speciesId,
                needed: line.units,
                available: Math.max(
                  0,
                  (rows.find((row) => row.id === line.speciesId)?.unitsInStock ?? 0) -
                    (rows.find((row) => row.id === line.speciesId)?.reserve ?? 0),
                ),
              },
            ],
          })
        }

        taken.push({ speciesId: line.speciesId, units: line.units })
      }

      const estimate = presetPrice ?? quote.total
      const id = crypto.randomUUID()
      const accessToken = randomToken()
      const ref = orderRef()

      try {
        await db().batch([
          db().insert(orders).values({
            id,
            ref,
            buyerName: body.buyerName,
            phone: body.phone,
            note: body.note ?? null,
            fulfilment: body.fulfilment,
            status: 'requested',
            slots,
            estimate,
            pickupFrom: chosen.from,
            pickupTo: chosen.to,
            heldUntil: chosen.to,
            afterHours: !isOpen(now, hours),
            accessToken,
            createdAt: now,
            updatedAt: now,
          }),
          db()
            .insert(orderLines)
            .values(
              quote.lines.map((line) => ({
                id: crypto.randomUUID(),
                orderId: id,
                speciesId: line.speciesId,
                speciesName: line.speciesName,
                stems: line.stems,
                units: line.units,
                unitPrice: line.unitPrice,
                amount: line.amount,
              })),
            ),
        ])
      } catch (cause) {
        await returnUnits(taken, now)
        throw cause
      }

      await invalidateCatalogue()

      return status(201, {
        ref,
        accessToken,
        estimate,
        lines: quote.lines,
        status: 'requested' as const,
        pickupFrom: chosen.from,
        pickupTo: chosen.to,
        heldUntil: chosen.to,
        afterHours: !isOpen(now, hours),
      })
    },
    {
      body: t.Object({
        buyerName: t.String({ minLength: 1, maxLength: 80 }),
        phone: t.String({ minLength: 6, maxLength: 24 }),
        note: t.Optional(t.String({ maxLength: 500 })),
        fulfilment: t.Union([t.Literal('pickup'), t.Literal('delivery')]),
        presetId: t.Optional(t.String()),
        slots: t.Optional(t.Array(slotSchema, { maxItems: 36 })),
        pickupFrom: t.Optional(t.Integer({ minimum: 0 })),
      }),
    },
  )
  // Buyers read their own order with the token from the tracking link, never the id.
  .get('/:ref', async ({ params, query, status, request }) => {
    const token = query.token
    if (!token) return status(401, { error: 'missing token' })

    const [order] = await db()
      .select()
      .from(orders)
      .where(and(eq(orders.ref, params.ref), eq(orders.accessToken, token)))

    if (!order) return status(404, { error: 'order not found' })

    const lines = await db().select().from(orderLines).where(eq(orderLines.orderId, order.id))

    return {
      ref: order.ref,
      status: order.status,
      fulfilment: order.fulfilment,
      note: order.note,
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
      lines: lines.map((line) => ({
        speciesId: line.speciesId,
        speciesName: line.speciesName,
        stems: line.stems,
        units: line.units,
        amount: line.amount,
      })),
    }
  })
