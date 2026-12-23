# Hold stock when a request is placed

**Severity:** High

## Current Problem

`apps/api/src/modules/orders.ts` inserts the order and its lines but never touches
`species.unitsInStock`. Stock moves only in `apps/api/src/modules/admin.ts:217`, when the florist
confirms. The comment above it is explicit: "Building a bouquet never touches stock."

Consequences, all of them reachable overnight:

- Two buyers request the last three rose bunches. Both are told the request was received.
- The florist confirms one at 08:00. The second fails with `409 not enough stock to confirm`.
- That buyer was told at 23:00 that the florist had it, and learns otherwise the next morning,
  which is the exact customer loss this work exists to fix.

The buyer's question, "if I order now is it there tomorrow", has no answer because nothing is
held.

## Target

Submitting an order takes the stems, atomically, before the buyer is told it worked.

```ts
// per line, conditional exactly like the confirm path
const taken = await db()
  .update(species)
  .set({ unitsInStock: sql`${species.unitsInStock} - ${line.units}`, updatedAt: now })
  .where(and(eq(species.id, line.speciesId), gte(species.unitsInStock, line.units)))
  .returning({ id: species.id })

if (taken.length === 0) {
  // nothing committed: release anything already taken in this request, then 409
}
```

The order stores `heldUntil` equal to the end of the buyer's collection window, and `afterHours`
computed server side from the hours module.

## Required Design

- **All or nothing.** If line three of four cannot be satisfied, the first two are returned
  before responding. A partial hold would silently shrink stock with no order to show for it.
- The shortage response names what is short and how much is left, so the buyer can adjust at
  23:00 instead of guessing.
- `afterHours` and `heldUntil` are computed on the server. A buyer cannot post a `heldUntil` of
  their choosing.
- The `409` body keeps the shape the existing confirm path already returns: `speciesId`, `needed`,
  and the available count, so the client can reuse one shortage renderer.
- `invalidateCatalogue()` after a successful hold, so the shop page stops advertising stems that
  are already spoken for.
- This applies to every order, not only after-hours ones. One path, and during the day the hold
  simply ends when the florist confirms minutes later.

## Tests

None added. Verify with curl: post an order, read `/api/catalogue`, confirm `unitsInStock`
dropped by the billed units. Then post two orders that together exceed stock and confirm the
second gets `409` and stock is unchanged from after the first.

## Done Criteria

- [ ] A successful request decrements stock by the billed units, bunches billed whole.
- [ ] A request that cannot be filled returns `409` and leaves stock untouched.
- [ ] `heldUntil` is the end of the chosen window, set by the server.
- [ ] `afterHours` is set by the server, ignoring the body.
- [ ] Catalogue is invalidated so the shop page reflects the hold.
- [ ] Typecheck and lint clean.
