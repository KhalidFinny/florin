# 02, high, web admin session and server functions

## Severity

high

## Current Problem

`apps/web` has exactly one server function, `getCatalogue`, which reads a public endpoint. There is no
way for the web app to call an authenticated admin endpoint, and no session concept at all.

The API takes `Authorization: Bearer <ADMIN_TOKEN>`. If the browser holds that token it lands in
client JavaScript and in devtools. The existing rule is that the browser never talks to the API, so the
token has to stay on the server.

## Target

`apps/web/src/lib/admin.ts`, one module holding the types, the cookie session, and every admin server
function.

### Session

- Cookie name `florin_admin`, `httpOnly`, `sameSite: 'lax'`, `path: '/'`, `maxAge: 12h`,
  `secure` only when the request URL is `https:` so local dev still works.
- `adminLogin({ password })`: verifies by calling `GET /api/admin/orders` with that bearer. On 200 it
  sets the cookie and returns `{ authed: true }`. On anything else it returns `{ authed: false }` with a
  message. It must not distinguish "wrong password" from "API down" beyond a generic failure, and it
  must not echo the token.
- `adminLogout()`: deletes the cookie.
- `getAdminSession()`: returns `{ authed: boolean }` only. Never returns the token.
- A private `bearer()` helper reads the cookie and throws `new Error('unauthorized')` when missing.
  Every other server function calls it.

### Data server functions

All `createServerFn`, all calling `${apiBase()}/api/admin/...` with the bearer, all returning typed
data. Export the types from this module so components import them with `import type`.

- `getAdminOrders({ status? })`
- `getAdminOrder({ ref })`
- `getAdminOverview()`
- `getAdminSpecies()`

### Mutation server functions

- `confirmOrder({ ref, finalPrice, readyAt, staffNote? })`
- `rejectOrder({ ref, staffNote, substituteSpeciesId? })`
- `setOrderStatus({ ref, status, staffNote? })`
- `setSpeciesStock({ id, unitsInStock })`
- `uploadSpeciesPhoto({ id, contentType, base64 })` decodes to `Uint8Array` and forwards as the request
  body with the right `content-type`. The API's 5 MB and mime checks still apply.

Every mutation throws a `Error` carrying the API's `error` message when the response is not ok, so the
UI can show it.

### Query options

`apps/web/src/lib/admin-queries.ts` holds `adminSessionQuery`, `adminOverviewQuery`, `adminOrdersQuery`,
`adminOrderQuery(ref)`, `adminSpeciesQuery`. Short `staleTime` (10s) because the florist expects the
queue to be current.

## Required Design

- **`apiBase` is currently private in `lib/api.ts`.** Export it and reuse it; do not copy the function.
- Server-only imports (`getCookie`, `setCookie`, `deleteCookie` from `@tanstack/react-start/server`) go
  through `await import(...)` inside the handler, so the client bundle cannot pull them in.
- Types mirror the API responses exactly. No `any`, no casts to dodge a shape.
- No `try/catch` around the fetches. A failed request throws; TanStack Query surfaces it.
- The token is never returned from any function.

## Tests

No test suite. `bun run typecheck --cwd apps/web` and `bun run build --cwd apps/web` must pass, and the
build must not fail on a server-only import leaking into the client graph.

## Done Criteria

- [ ] Logging in with the right password sets the cookie; the wrong one returns `authed: false`
- [ ] Every admin server function refuses without the cookie
- [ ] No function returns the token
- [ ] `apiBase` is exported once and used by both modules
- [ ] `typecheck` and `build` pass