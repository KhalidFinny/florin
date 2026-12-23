# Honest after-hours copy

**Severity:** Medium

## Current Problem

`apps/web/src/features/bouquet/components/Composer.tsx` shows "The florist has it." the moment a
request succeeds, at any hour. At 23:00 that reads as "someone is on it now". After issue 02 it
is also understating what actually happened: the stems are held.

`ShopClosed.tsx` renders only when the catalogue has no presets, so a closed shop looks open.

## Target

Copy that matches the new behaviour, in two states.

**While closed** (above the submit button):

> The shop is shut. This is held for you and goes to the florist when we open Tuesday at 08:00.

**Receipt, closed:**

> Held for you. Three rose bunches and two gerbera are waiting. Collect Tuesday between 08:00
> and 10:00. The florist confirms the final price before anything is cut.

**Receipt, open:** the existing wording stays, plus the window.

## Required Design

- Never say "reserved" or "paid". A hold is not a sale, and the price is still an estimate.
- Never imply someone is awake. No "we'll reply shortly", no countdown, no "24/7".
- Name the day and time, using `formatWhen`, not a relative phrase like "tomorrow morning", which
  is wrong at 23:59 on a Sunday when the shop opens Tuesday.
- The closed state is computed on the server and passed down, so first paint is never wrong. The
  client may refine after hydration if the shop opens while someone is reading.
- No em dashes.

## Tests

None added. Verify with a faked 23:00 and a faked 10:00 and compare the two screenshots.

## Done Criteria

- [ ] At 23:00 the composer names the shop as shut and the next opening time.
- [ ] At 10:00 no closed copy appears.
- [ ] The receipt states the hold and the window, and does not claim the florist has seen it
  while the shop is shut.
- [ ] No copy claims stock is paid for or guaranteed beyond the window.
- [ ] Typecheck and lint clean.
