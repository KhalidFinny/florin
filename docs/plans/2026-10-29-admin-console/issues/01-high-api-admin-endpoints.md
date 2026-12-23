# 01, high, API admin endpoints

## Severity

high

## Current Problem

`apps/api/src/modules/admin.ts` can list orders, read one, confirm, reject, patch stock and upload a
photo. It cannot answer the three questions the console asks:

1. What did the shop earn, and what is waiting? No summary endpoint.
2. What is in stock right now, freshly? Only `/api/catalogue` returns species, and it is the public
   60 second KV cache. Admin must not read its own numbers through the shop's cache.
3. What happens after confirm? Statuses `ready`, `collected` and `delivered` exist in the schema and in
   `orders.ts`, but no endpoint moves an order into them.

## Target

Three additions to `apps/api/src/modules/admin.ts`, inside the existing `adminRoutes` group so they
inherit the bearer check.

### `GET /api/admin/overview`

Returns everything both the dashboard and the money view need, in one round trip:

```ts
{
  money: {
    today: { revenue, orders },
    week:  { revenue, orders },
    month: { revenue, orders },
    all:   { revenue, orders },
    average: number,          // all-time revenue / all-time orders, 0 when no orders
  },
  pending: { count, value },  // status 'requested', valued at estimate
  statusCounts: Record<Status, number>,
  days: { day: string; revenue: number; orders: number }[],  // last 14 Jakarta days, zero filled
  stock: { value: number; species: number; low: { id, name, unitsInStock, unitType }[] },
}
```

Rules:
- Committed money is `status IN ('confirmed','ready','collected','delivered')`, valued
  `COALESCE(final_price, estimate)`. `requested` is outstanding, never takings.
- Day boundaries are Jakarta days. Bucket with `date(created_at / 1000, 'unixepoch', '+7 hours')` and
  compute the period starts in JavaScript from `Date.now() + 7h`, so the SQL and the day keys agree.
- `low` is `unitsInStock <= 3`, ordered by stock ascending then `sort`.
- Four reads, issued with `Promise.all`: one conditional-aggregate totals row, one `GROUP BY status`,
  one 14 day `GROUP BY day`, one species select. The species table is a dozen rows; computing
  `stock.value` and `low` in JavaScript is cheaper than a second aggregate.

### `GET /api/admin/species`

Fresh species rows, no KV. Same shape the catalogue returns so the web types are unchanged, ordered by
`sort`, mapped with `photoUrl` derived from `photoKey`.

### `POST /api/admin/orders/:ref/status`

Body `{ status: 'ready' | 'collected' | 'delivered' | 'cancelled', staffNote?: string }`.

Allowed moves, everything else is `409`:

| from | to |
|---|---|
| `confirmed` | `ready`, `cancelled` |
| `ready` | `collected` (pickup only), `delivered` (delivery only), `cancelled` |

`collected` on a delivery order and `delivered` on a pickup order are both `409`, because the two are
not interchangeable. Sets `updatedAt`; writes `staffNote` when given. Returns
`{ ref, status }`.

## Required Design

- Stay inside `adminRoutes`; the `onBeforeHandle` bearer check must cover the new routes.
- Reuse the `t.Union` status literal already in the file rather than redeclaring it.
- Select only the columns the response needs.
- No new dependency, no service layer. One file.
- `invalidateCatalogue` is not needed for the overview (it reads D1 directly) but is already called on
  stock writes, which stays correct.

## Tests

No test suite in this repo. Validation is `bun run typecheck --cwd apps/api` plus curl against
`localhost:8787` for each new route, including one refused transition.

## Done Criteria

- [ ] `GET /api/admin/overview` returns money, pending, status counts, 14 days and stock in one call
- [ ] `GET /api/admin/species` returns fresh rows with `photoUrl`
- [ ] `POST /api/admin/orders/:ref/status` moves `confirmed -> ready -> collected` and refuses the rest
- [ ] All three return 401 without the bearer token
- [ ] `bun run typecheck --cwd apps/api` passes