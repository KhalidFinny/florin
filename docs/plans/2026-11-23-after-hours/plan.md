# After-hours ordering

> **Status:** Implemented and verified against the local API, 2026-11-23. Deferred items
> (substitutions, scoring, chatbot) are intentionally not built. Migration 0002 applied locally
> only; a deploy must run it remotely.

## Goal

Let someone order at 23:00 and get a promise the software can keep: the stems are held for
them, and here is the window they can collect. Today a night order reserves nothing and can be
rejected the next morning.

## Architecture

Hours become one shared fact pinned to `Asia/Jakarta`. Submitting an order holds stock atomically
and ties the hold to the buyer's collection window. Confirming no longer moves stock, and an
expired hold returns the stems.

## Tech Stack

React 19, TanStack Start + Router + Query, Tailwind v4 tokens, Elysia 1.4.30 on Cloudflare
Workers, Drizzle over D1, a Cron Trigger for hold expiry.

## Must Not Forget

- **Stock moves at request time, once.** `apps/api/src/modules/admin.ts:217` currently decrements
  on confirm. If that is left in place while orders also decrement, every order is charged twice.
  Confirm must stop decrementing in the same change that makes create decrement.
- **Every hold must have a release.** Reject, cancel, and expiry all return the stems. A hold
  with no release path is a stock leak that empties the shop in a week.
- **The decrement is conditional**, `WHERE units >= n`, exactly as the confirm path does today.
  Never read stock and then write it; two buyers race on the last bunch.
- **Hours are pinned to Asia/Jakarta.** Never `new Date().getHours()`. Follow
  `shared/lib/shop-time.ts`.
- **A hold is not a sale.** Copy says "held for you until", never "reserved and paid".
- **No em dashes** in UI copy, matching the admin plan.
- Reuse `formatShopClock` and `formatWhen`; do not add a second date formatter.
- **No percentage buffer on stock.** At two lilies a 20% reserve is 0.4 units. Use a per-species
  integer `reserve`, defaulting to zero.
- **Provisional means unverified, not deducted.** Tier availability by `species.updatedAt` age.
  A hold makes stock more accurate, so a deducted stem is never amber for that reason.
- **Do not restyle the 3D.** The look was chosen deliberately. Issue 11 is a caption only.
- No tests unless asked. `typecheck`, `lint`, curl and screenshots only.

## Issue Index

### High

1. [01-shop-hours-as-one-fact](issues/01-high-shop-hours-as-one-fact.md)
2. [02-hold-stock-on-request](issues/02-high-hold-stock-on-request.md)
3. [03-stop-decrementing-on-confirm](issues/03-high-stop-decrementing-on-confirm.md)

### Medium

4. [04-collection-windows](issues/04-medium-collection-windows.md)
5. [05-hold-expiry-and-release](issues/05-medium-hold-expiry-and-release.md)
6. [06-honest-after-hours-copy](issues/06-medium-honest-after-hours-copy.md)
7. [07-florist-morning-queue](issues/07-medium-florist-morning-queue.md)
8. [09-verified-vs-provisional-stock](issues/09-medium-verified-vs-provisional-stock.md)
9. [10-pre-pickup-photo](issues/10-medium-pre-pickup-photo.md)

### Low

10. [11-design-preview-label](issues/11-low-design-preview-label.md)
11. [08-deferred-chatbot](issues/08-low-deferred-chatbot.md)
12. [12-deferred-substitutions-and-scoring](issues/12-low-deferred-substitutions-and-scoring.md)

## Target Architecture

```
apps/api/src/lib/shop-hours.ts     isOpen, nextOpen, windowsAfter
apps/api/src/lib/holds.ts          releaseExpired, returnUnits
        │
        ├─ POST /orders        decrement + insert + heldUntil = window.to
        ├─ confirm             status only, no stock move
        ├─ reject/cancel       returnUnits
        ├─ cron                releaseExpired
        └─ catalogue           sellable = units - reserve, tier by updatedAt age
```

Order photos reuse the existing R2 bucket and `/api/photos/*`, so the buyer sees the finished
bunch before they arrive.

## Priority Order

1. Hours, so windows exist to hold against.
2. Windows, so a hold has an expiry that means something.
3. Hold on request, with confirm no longer decrementing. These two land together or stock is
   wrong either way.
4. Expiry and release, so holds cannot leak.
5. Copy that states the promise.
6. Verified vs provisional, so the count is never presented as more certain than it is.
7. The florist's morning queue.
8. The pre-pickup photo, which closes the model-versus-reality gap.
9. The preview label, which is one sentence.
10. The deferred notes.

## Validation Commands

```bash
cd apps/web && bun run typecheck
cd apps/web && bun run lint
curl -s localhost:8787/api/health
curl -s -X POST localhost:8787/api/orders -H 'content-type: application/json' -d '{...}'
curl -s localhost:8787/api/catalogue | grep unitsInStock   # drops after the request
```

Screenshots of the closed composer, the receipt, and the admin queue, at 1440 and 390.

## Rollout Plan

- [x] Phase 1: hours module, vars, echoed by `/api/health`.
- [x] Phase 2: collection windows from `windowsAfter`.
- [x] Phase 3: hold on request and stop decrementing on confirm, in one change.
- [x] Phase 4: expiry cron plus lazy release.
- [x] Phase 5: closed copy and receipt wording.
- [x] Phase 6: provisional tier and per-species reserve.
- [x] Phase 7: admin queue order and the held marker.
- [x] Phase 8: order photo upload and the buyer's view of it.
- [x] Phase 9: the design-preview line.
- [x] Phase 10: record the deferred decisions.

## Done Criteria

- [x] At a faked 23:00 the composer says the shop is shut, names the next opening, and offers
  only windows the shop can staff.
- [x] Submitting at 23:00 drops `unitsInStock` for the held stems and the receipt states the
  hold and its window.
- [x] A second request for the last bunch is refused at submit with a shortage, not next morning.
- [x] Confirming an order does not decrement stock a second time.
- [x] Rejecting or letting a hold expire returns the stems.
- [x] The admin queue shows the overnight request above a same-morning one.
- [x] A stem not touched in three days reads as provisional, and is still orderable.
- [x] The florist can attach a photo to a confirmed order and the buyer sees it before arriving.
- [x] The composer states the preview is a design, not a photograph.
- [x] Typecheck and lint clean, screenshots captured.
