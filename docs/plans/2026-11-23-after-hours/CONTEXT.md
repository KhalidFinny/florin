# After-hours ordering

> **Status:** Plan only. Not started. 2026-11-23.

## Problem

The shop closes at 19:00 and opens at 08:00, but nothing in the code knows that. Hours existed
only as copy in a section that has since been deleted, and `ShopClosed` renders only when the
catalogue is empty, so 14:00 and 02:00 behave identically.

Behind that sits a sharper defect, and it is not about hours at all. **Stock only moves when
the florist confirms, in the morning** (`apps/api/src/modules/admin.ts:217`). Building a
bouquet never touches stock. So:

- A request placed at 23:00 reserves nothing.
- Two people can request the same last three rose bunches overnight.
- The florist confirms one, and the other fails at 08:00 with `409 not enough stock to confirm`
  after being told "The florist has it."

The buyer asked a simple question the site cannot answer: *if I order now, is it actually
there tomorrow?* The honest answer today is "unknown, ask in the morning", which is the
customer loss the Singapore case studies describe.

## Fix

Make the request itself hold the stems.

- Submitting an order decrements stock atomically, in the same conditional-update pattern the
  florist's confirm already uses. If a stem is short, the buyer is told at 23:00, not at 08:00.
- The hold is tied to the collection window the buyer chose and expires with it, returning the
  stems to stock.
- Confirm no longer decrements, because the stock already moved at request time.
- Hours become a real shared fact so the site can say when the held bunch can be collected.

The buyer's experience at 23:00 becomes: *"Held for you. Collect Tuesday 08:00 to 10:00."*
That is a promise the software can keep, and it is the whole study case.

## Architecture Now

```
buyer at 23:00, picks 3 rose, 2 gerbera
  └─ windowsAfter(now) -> Tue 08:00-10:00, 10:00-12:00, ...
     └─ POST /api/orders { slots, pickupFrom, pickupTo }
        ├─ BEGIN: UPDATE species SET units = units - n WHERE units >= n
        │        any line fails -> 409 shortage, nothing written
        ├─ INSERT order (status requested, heldUntil = pickupTo, afterHours = 1)
        └─ invalidateCatalogue()
           └─ receipt: "Held for you. Collect Tue 08:00-10:00."
              └─ florist confirms at 08:05 (no second decrement)
                 └─ buyer tracking: "Confirmed, collect Tue 08:00-10:00"

hold that is never confirmed
  └─ heldUntil passes -> stems return to stock, order cancelled with a reason
```

## Key Files

Hours as one fact:

- `apps/api/src/lib/shop-hours.ts` (new), `apps/web/src/shared/lib/shop-hours.ts` (new).
- `apps/api/wrangler.jsonc`, `apps/web/wrangler.jsonc` for open days and times.

The hold:

- `apps/api/src/modules/orders.ts` — decrement on create.
- `apps/api/src/modules/admin.ts` — confirm stops decrementing; reject and cancel return stock.
- `apps/api/src/db/schema.ts` and a migration — `heldUntil`, `afterHours`, `pickupFrom`,
  `pickupTo`.
- `apps/api/src/lib/holds.ts` (new) — release expired holds, called from the cron and lazily.

The buyer:

- `apps/web/src/features/bouquet/hooks/useComposer.ts`, `.../components/Composer.tsx`,
  `.../components/ComposerForm.tsx`.

The florist:

- `apps/web/src/features/admin/components/requests/*`, `apps/api/src/modules/admin.ts`.

## Important Behavior Changes

- **Submitting now moves stock.** An abandoned request holds stems until its window ends. That
  is the cost of a real promise, and the expiry is what keeps it bounded.
- Confirming no longer decrements. If it still did, every order would be charged twice.
- Rejecting, cancelling, or expiring returns stems to stock. Without that, a few abandoned
  requests would empty the shop.
- A buyer can be refused at submit time. That is the point: better a refusal at 23:00 than a
  rejection at 08:00.
- Existing rows stay valid; `heldUntil` is null for them and they behave as today.

## Tests

None added, per the project contract. Validation is `bun run typecheck`, `bun run lint`, curl
against the local API for the hold and the release, and screenshots at a faked 23:00 and 10:00.

## Validation Done

Nothing yet. This is a plan.

## Known Notes

- The shop is fictional, so hours are a study-case assumption: Tuesday to Sunday, 08:00 to 19:00,
  closed Monday, two-hour make time. They live in wrangler vars so the assumption is visible and
  changeable without touching logic.
- Holding stock makes the catalogue's `unitsInStock` drop the moment someone requests. That is
  correct, and it means the site can show "1 left" honestly rather than showing stock that is
  already spoken for.
- Two requests racing for the last bunch is settled by the conditional update, not by a lock.
  D1 is single-writer per database, and the `WHERE units >= n` guard makes the loser fail
  cleanly with a shortage.
- A genuinely late-night handover is out of scope and stays out of scope. With holds and
  windows, the good version of that idea is already sold: collect first thing, stems held.
- A chatbot is a separate build. It would answer "do you have lilies" from the same catalogue
  the hold system keeps accurate, and it should never invent stock.
- **A percentage buffer on stock is rejected.** With two lilies in stock, 20% is 0.4 units, which
  is not a quantity anyone can hold back. The shop gets a per-species `reserve` integer instead,
  defaulting to zero, which composes with the hold: reserve is a floor never sold, the hold is
  what moves `unitsInStock`.
- **"Provisional" is about verification, not deduction.** Auto-deducting on order makes stock
  more accurate, so a stem must never be flagged amber for having been sold. Amber means the
  florist has not touched that row in a while, read from the `species.updatedAt` column that
  already exists.
- **The 3D look does not change.** The preview gets a caption saying it is a design rather than a
  photograph. Restyling the render would discard choices made over several rounds for a problem
  that one sentence solves.
- **Order photos reuse what is already there.** R2, the `PHOTOS` binding and `PUT
  /species/:id/photo` all exist, so attaching a photo to an order is a new key prefix and a
  buyer view, not a new image pipeline.
- **Substitutions and post-pickup scoring are deferred.** The confirm handshake already exists;
  what is missing is the substitution table and its pricing rule, and the photo makes most of
  that unnecessary. Scoring needs order volume a study case does not have.
