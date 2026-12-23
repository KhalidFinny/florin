# Stop decrementing stock on confirm

**Severity:** High

## Current Problem

`apps/api/src/modules/admin.ts:210-232` decrements `species.unitsInStock` for every line when
the florist confirms an order. That is correct today, because confirm is the only moment stock
moves.

Once issue 02 makes the request itself hold the stems, this code double-charges every order:
three rose bunches leave stock when the buyer submits, and three more when the florist confirms.
Within a day the shop reads as empty while its shelves are full.

The two changes are one change. Shipping issue 02 alone breaks the shop by over-selling; shipping
this alone breaks it by never moving stock at all.

## Target

Confirm becomes a status transition plus the final price and time, with no stock arithmetic.

```ts
// before: decrement each line, then update the order
// after:  the stems are already held, so confirm only records the decision
await db().update(orders).set({
  status: 'confirmed',
  finalPrice: body.finalPrice,
  readyAt: body.readyAt,
  staffNote: body.staffNote ?? null,
  heldUntil: null,          // the hold becomes a sale
  updatedAt: Date.now(),
}).where(eq(orders.id, order.id))
```

`heldUntil: null` is the signal that the stems are now sold rather than held, which the expiry
job in issue 05 relies on.

## Required Design

- Delete the per-line conditional update loop entirely. Leaving it behind a flag is worse than
  deleting it; there is one correct behaviour.
- Confirm still rejects an order that is not `requested`, unchanged.
- If a confirmed order is later cancelled, the stems return to stock through the same release
  path the reject handler uses, because a confirmed order's stems are gone from inventory and
  cancelling it must not lose them.
- Keep the `409` on shortage for the confirm path only if a hold could ever be missing. With
  holds in place it cannot, so remove that branch rather than leaving dead code. If it is kept,
  it needs a comment saying why it is still reachable.

## Tests

None added. Verify by confirming a real order after issue 02 and reading `/api/catalogue`: stock
must not drop a second time.

## Done Criteria

- [ ] Confirm no longer touches `species.unitsInStock`.
- [ ] Confirming sets `heldUntil` to null.
- [ ] Cancelling a confirmed order returns its stems.
- [ ] Stock after submit plus confirm equals stock after submit alone.
- [ ] Typecheck and lint clean.
