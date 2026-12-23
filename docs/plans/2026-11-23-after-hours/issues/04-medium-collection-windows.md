# Collection windows

**Severity:** Medium

## Current Problem

The composer tells the buyer "Ready two hours after the florist confirms". At 23:00 that
describes 01:00, which the shop does not staff, and the buyer has no way to say when they can
actually come. `orders` has `readyAt` but no record of what the buyer wanted.

Issue 02 also needs a window to hang the hold's expiry on. Without one, `heldUntil` has no
honest value.

## Target

The buyer picks from windows the shop can staff.

- `orders` gains `pickupFrom` and `pickupTo` (nullable epoch ms).
- The composer offers the next four from `windowsAfter(now, 4)`: two-hour blocks inside opening
  hours, starting at the next opening when the shop is shut.
- The chosen window is sent with the order, stored, and shown on the receipt.
- `heldUntil` is set to that window's end.

## Required Design

- Windows are derived from the hours module. Never hardcode a time in a component.
- A window that begins inside the make time is not offered. At 10:30 the 08:00 to 10:00 window is
  gone and the earliest is 12:00 to 14:00.
- No late-night windows. This is the deliberate answer to "can I collect at 23:00": the shop does
  not staff it, so the site does not sell it.
- Default selection is the first available window, so a buyer who ignores the control still gets
  a sane answer and a real hold.
- Delivery orders carry a window too, since "same day" still needs a half-day the shop can plan.

## Tests

None added. Verify at a faked 23:00 that the first window is the next opening, and at a faked
10:30 that no window starts before 12:00.

## Done Criteria

- [ ] At 23:00 the earliest window is the next opening, not tonight.
- [ ] At 10:30 no window starting before 12:00 is offered.
- [ ] The chosen window is stored, shown on the receipt, and becomes `heldUntil`.
- [ ] A buyer who ignores the control gets the first window.
- [ ] Typecheck and lint clean.
