# Verified vs provisional availability

**Severity:** Medium

## Current Problem

`apps/web/src/features/bouquet/components/StemStepper.tsx` shows `unitsInStock` as a fact. It is
not one: it is whatever the florist last typed, and `species.updatedAt` records when that was but
nothing reads it. The seed data is three days old on day one, and would be a week old after a
quiet week, and the builder still presents it with the same confidence.

The buyer has no way to tell "the florist counted this an hour ago" from "nobody has looked at
this since Tuesday".

## Target

Two tiers, derived from one existing column.

- **Confirmed** — `species.updatedAt` within the last 48 hours. Shown plainly.
- **Provisional** — older than that. Shown with an amber dot and "subject to confirmation".

Both remain selectable. A provisional stem is not withheld; the buyer is simply told the shop
will confirm it.

`species` gains `reserve` (integer, default 0): units the florist keeps back for walk-ins and
substitutions. Sellable stock is `unitsInStock - reserve`, floored at zero.

## Required Design

- **Tier by verification age, not by whether an order deducted it.** Auto-deduction makes stock
  *more* accurate, so marking deducted stems provisional would turn the site amber exactly when
  it knows most. The amber state means "a human has not looked recently".
- **No percentage buffer.** 20% of two lilies is 0.4 units, which is not a quantity. A reserve is
  an integer the florist sets per species, and 0 is a valid answer. Do not derive it from a
  percentage.
- Reserve and hold compose without double-counting: reserve is a floor the shop never sells
  below, the hold from issue 02 is the mechanism that moves stock. Sellable = `units - reserve`,
  and the hold decrements `units`.
- The threshold is a wrangler var, not a literal, so the shop can tighten it in summer.
- The amber state must not appear on the hero or the rail. Those show presets, and a preset's
  availability is the florist's judgement, not a stem count.
- `updatedAt` moves on every stock write, including a hold from issue 02. That is correct: a hold
  is a fresh fact about that species.

## Tests

None added. Verify by setting `updatedAt` three days back on one species and confirming it alone
shows amber, and that reserving one unit lowers the sellable count shown.

## Done Criteria

- [ ] One species with a stale `updatedAt` shows provisional; the others stay plain.
- [ ] A stale species is still selectable and still holds stock on request.
- [ ] `reserve` lowers sellable stock without touching `unitsInStock`.
- [ ] The threshold comes from config.
- [ ] Typecheck and lint clean.
