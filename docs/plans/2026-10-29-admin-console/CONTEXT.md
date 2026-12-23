# Admin console

## Problem

The API for the whole v1 loop already works: `POST /api/orders` takes `slots: {speciesId, color}[]`,
validates stock, quotes, and writes the order. Admin confirm, reject, stock patch and photo upload all
exist. Nothing has a screen. The florist cannot see a request, cannot confirm one, and has no idea what
the shop is holding or earning.

So the shop has a working back end and no way to run itself.

## Fix

One admin console at `/admin`, inside the existing `apps/web` app, in the HIG instrument language the
`comp-3-admin.html` comp already set. Four views behind one password: overview, requests, inventory,
money. Three small API additions fill the gaps the screens need (a money and stock summary, a fresh
species list, and the status transitions after confirm).

Admin auth is a session cookie on the web origin. The password is verified against the API, the token
never reaches client JavaScript, and every admin read goes through a server function that attaches the
bearer server-side. This keeps the existing rule: the browser never talks to the API.

## Architecture Now

```
browser
  └─ /admin (TanStack Start route, one route + ?view=)
       ├─ server fns (apps/web/src/lib/admin.ts)  ── bearer from httpOnly cookie ──┐
       │     login / session / orders / overview / species / confirm / reject /   │
       │     status / stock / photo                                              │
       └─ components/admin/*  (shell, overview, requests, inventory, money)      │
                                                                                v
                                                          apps/api (Elysia on Workers)
                                                            GET  /api/admin/orders
                                                            GET  /api/admin/orders/:ref
                                                            GET  /api/admin/overview      (new)
                                                            GET  /api/admin/species       (new)
                                                            POST /api/admin/orders/:ref/confirm
                                                            POST /api/admin/orders/:ref/reject
                                                            POST /api/admin/orders/:ref/status  (new)
                                                            PATCH /api/admin/species/:id/stock
                                                            PUT  /api/admin/species/:id/photo
                                                                 |
                                                              D1 (DB), R2 (PHOTOS)
```

## Key Files

Backend
- `apps/api/src/modules/admin.ts`: the three new endpoints live beside the existing ones.
- `apps/api/src/lib/pricing.ts`: reused unchanged, the one place bunch pricing lives.

Web, session and data
- `apps/web/src/lib/admin.ts`: types, the httpOnly cookie session, and every admin server function.
- `apps/web/src/lib/admin-queries.ts`: the query options the screens share.
- `apps/web/src/lib/api.ts`: `apiBase` becomes exported so the admin module reuses it.

Web, screens
- `apps/web/src/routes/admin.tsx`: the guard, the shell, and the `?view=` switch.
- `apps/web/src/components/admin/ui.tsx`: Panel, Stat, Chip, Button, Field. The shared atoms.
- `apps/web/src/components/admin/AdminLogin.tsx`
- `apps/web/src/components/admin/AdminShell.tsx`
- `apps/web/src/components/admin/Overview.tsx`
- `apps/web/src/components/admin/Requests.tsx`
- `apps/web/src/components/admin/Inventory.tsx`
- `apps/web/src/components/admin/Money.tsx`

Tokens
- `apps/web/src/styles.css`: the instrument tokens (ground, fill, accent tint, destructive, warn,
  radius, the HIG type steps). Components reference tokens, never hex.

## Important Behavior Changes

- Stock still moves only on confirm. Nothing in the admin changes that.
- `POST /api/admin/orders/:ref/status` only allows `confirmed -> ready`, then `ready -> collected`
  for pickup or `ready -> delivered` for delivery, plus `cancelled` from confirmed or ready. It refuses
  anything else with 409, so the order cannot jump backwards.
- Money counts an order once it is committed: `confirmed`, `ready`, `collected`, `delivered`, valued at
  `finalPrice` (falling back to `estimate`). `requested` is shown as outstanding, never as takings.
- Days are Jakarta days. D1 stores epoch milliseconds, so bucketing adds the +07:00 offset in SQL.
- The admin password is `ADMIN_TOKEN`. There is still no user table, which is the recorded decision.

## Tests

No test suite exists in this repo and none is added. Validation is `bun run typecheck`, `bun run build`,
and a real click-through in a browser with screenshots, per the operating contract.

## Validation Done

Filled in during execution. See `plan.md`.

## Known Notes

- The 14-day revenue strip is drawn with divs, not a chart library. One 14-value bar row does not
  justify a dependency in a Worker bundle. Stated here so the choice is reviewable.
- Photo upload goes through a server function as base64, because the browser cannot reach the API. The
  API's 5 MB cap still applies.
- The admin is a single route with a `?view=` search param rather than nested routes. One guard, one
  login gate, real deep links, no duplicated `beforeLoad` in four files.