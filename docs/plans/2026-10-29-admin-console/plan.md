# Admin console

> **Status:** Not started. 2026-10-29.

## Goal

Give the florist a screen for every admin job the API already supports: see requests, confirm or
refuse one with a final price, track stock, and see what the shop earned.

## Architecture

One `/admin` route in `apps/web` behind a password, four views switched by `?view=`, all reads and
writes through server functions that hold the bearer token server-side. Three new endpoints on
`apps/api`.

## Tech Stack

React 19, TanStack Start + Router + Query, Tailwind v4 tokens, Elysia 1.4.30 on Cloudflare Workers,
Drizzle over D1, R2 for photos.

## Must Not Forget

- **Design direction is the existing admin comp** (`.amp/in/comps/comp-3-admin.html`) and the instrument
  tokens in `.amp/in/comps/instrument.css`. Do not invent a palette. Reuse `--color-green` (#305242),
  `--color-ink`, `--color-line`, `--color-muted`; add only the instrument tokens that are missing.
- **HIG discipline:** 4pt spacing, 44px targets, one accent (green), destructive red only for
  irreversible actions, focus ring never removed, no text under 12px.
- **Design read:** an admin console for a two-person florist, in an Apple HIG instrument language over
  the Florin palette, dial ENERGY 1 / RHYTHM 1 / MOTION 1.
- **No em dashes** anywhere in UI copy.
- **Stock moves only on confirm.** Never on build, never on status change.
- **Money is integer rupiah, times are epoch milliseconds.** Reuse `formatRupiah` from `#/lib/catalogue`.
- **The browser never calls the API.** Every admin request goes through a server function.
- **Reuse, do not fork:** `Bouquet` from `#/components/Bouquet` renders the order preview,
  `SpeciesGlyph` renders the stock icon, `formatRupiah` and `stockLabel` come from `#/lib/catalogue`.
- **Every data view needs empty, loading and error states.** TanStack Query covers loading and error;
  the empty state is written by hand.
- Do not run unit, smoke or e2e tests. `typecheck`, `build` and `lint` only, plus a real browser
  click-through with screenshots.
- Do not deploy, do not push, do not init git without a command.

## Issue Index

High
- [01-high-api-admin-endpoints](issues/01-high-api-admin-endpoints.md)
- [02-high-web-admin-session](issues/02-high-web-admin-session.md)
- [03-high-admin-shell-and-overview](issues/03-high-admin-shell-and-overview.md)
- [04-high-admin-requests](issues/04-high-admin-requests.md)

Medium
- [05-medium-admin-inventory-and-money](issues/05-medium-admin-inventory-and-money.md)

## Target Architecture

```
/admin?view=overview   needs confirming, today's takings, ready, low stock
/admin?view=requests   queue on the left, the selected order on the right
/admin?view=inventory  every species, stock, stock value, photo
/admin?view=money      today / 7 days / 30 days / all time, 14 day strip, recent takings
```

No session -> the login form renders in place of the shell. No redirect loop.

## Priority Order

1. 01 API endpoints
2. 02 Session and server functions
3. 03 Shell, tokens and overview
4. 04 Requests
5. 05 Inventory and money

## Validation Commands

```bash
bun run typecheck
bun run build
bun run lint --cwd apps/web
```

Then, with `bun run dev` running: log in at `localhost:3000/admin`, click every view, confirm one
seeded order, adjust one stock row, upload one photo, and capture screenshots at 1440 and 390.

## Rollout Plan

- [ ] 01 `GET /api/admin/overview`, `GET /api/admin/species`, `POST /api/admin/orders/:ref/status`
- [ ] 02 Session cookie, login, logout, and the admin server functions
- [ ] 03 Instrument tokens, shell, login screen, overview
- [ ] 04 Requests: queue, order detail, confirm, reject
- [ ] 05 Inventory and money
- [ ] Update `HANDOFF.md` and `PROGRESS.md`

## Done Criteria

- [ ] `/admin` shows the login form when there is no session, and the shell when there is
- [ ] The overview shows real numbers from D1, not placeholders
- [ ] A requested order can be confirmed with a final price and a ready time, and stock drops
- [ ] An order can be refused with a note
- [ ] Stock can be adjusted per species and the shop page reflects it after the 60s cache clears
- [ ] Money view totals match the orders that are actually committed
- [ ] Every view has empty, loading and error states
- [ ] No horizontal overflow at 390, 768 and 1440
- [ ] `typecheck` and `build` pass for both apps
- [ ] Screenshots captured and inspected for every view at 1440 and 390