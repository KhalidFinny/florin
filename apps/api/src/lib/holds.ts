import { and, eq, isNotNull, lte, sql } from 'drizzle-orm'
import { db } from '../db/client'
import { orderLines, orders, species } from '../db/schema'
import { invalidateCatalogue } from './cache'

type HeldLine = { speciesId: string; units: number }

/** Give held or sold stems back to the shelf. Every release path goes through here. */
export async function returnUnits(lines: HeldLine[], now: number): Promise<void> {
  for (const line of lines) {
    await db()
      .update(species)
      .set({ unitsInStock: sql`${species.unitsInStock} + ${line.units}`, updatedAt: now })
      .where(eq(species.id, line.speciesId))
  }
  await invalidateCatalogue()
}

/**
 * Close holds whose collection window has passed and put the stems back. The status update is
 * guarded on `requested`, so two overlapping runs cannot return the same order's units twice.
 */
export async function releaseExpired(now: number): Promise<number> {
  const stale = await db()
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(eq(orders.status, 'requested'), isNotNull(orders.heldUntil), lte(orders.heldUntil, now)),
    )

  let released = 0

  for (const order of stale) {
    const closed = await db()
      .update(orders)
      .set({ status: 'cancelled', heldUntil: null, staffNote: 'hold expired', updatedAt: now })
      .where(and(eq(orders.id, order.id), eq(orders.status, 'requested')))
      .returning({ id: orders.id })

    if (closed.length === 0) continue

    const lines = await db().select().from(orderLines).where(eq(orderLines.orderId, order.id))
    await returnUnits(lines, now)
    released += 1
  }

  return released
}
