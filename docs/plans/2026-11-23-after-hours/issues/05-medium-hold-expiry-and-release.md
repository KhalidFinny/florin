# Hold expiry and release

**Severity:** Medium

## Current Problem

Nothing exists yet, but issue 02 creates a way to lose stock permanently: every request holds
stems, and a request the florist never confirms holds them forever. Rose is three bunches, so
three abandoned requests at 23:00 would make the shop read as empty while the cooler is full.

Reject already exists in `apps/api/src/modules/admin.ts` and does not return stock, because
today it never took any.

## Target

One release path, used by reject, cancel, and expiry.

```ts
// apps/api/src/lib/holds.ts
export async function returnUnits(lines: OrderLine[], now: number): Promise<void>
export async function releaseExpired(now: number): Promise<number>
```

- `returnUnits` adds the billed units back to `species.unitsInStock` and invalidates the
  catalogue cache.
- `releaseExpired` finds orders still `requested` with `heldUntil` in the past, returns their
  units, and closes them with `status: 'cancelled'` and a `staffNote` of "hold expired".
- Runs from a Cron Trigger every 15 minutes, and lazily on catalogue read so a stale hold cannot
  block a morning sale even if the cron is late.

## Required Design

- Reuse the existing `cancelled` status rather than adding `expired`. Adding a status touches
  `nextStatuses`, `statusCounts`, and the admin filters for a distinction the `staffNote` already
  carries.
- Release is idempotent. `releaseExpired` must not return the same order's units twice if two
  runs overlap, so the status update and the stock return belong to one guarded write.
- The lazy release on catalogue read is the safety net, not the main path. It must not run on
  every request; gate it on the same 60 second cache window the catalogue already uses.
- Add the Cron Trigger to `apps/api/wrangler.jsonc` and a `scheduled` export alongside the
  default app export in `apps/api/src/index.ts`.
- Reject and cancel call `returnUnits`. Confirmed orders that are cancelled return their stems
  too, since issue 03 makes their stems permanently gone at confirm.

## Tests

None added. Verify by posting an order with a `heldUntil` in the past via a faked clock, running
the release, and reading `/api/catalogue` to see the units return.

## Done Criteria

- [ ] Rejecting an order returns its stems.
- [ ] Cancelling a confirmed order returns its stems.
- [ ] An expired hold returns its stems and closes the order with a reason.
- [ ] Two overlapping releases do not double-return.
- [ ] Cron is configured and the `scheduled` handler is exported.
- [ ] Typecheck and lint clean.
