# 05, medium, admin inventory and money

## Severity

medium

## Current Problem

The florist cannot see or change what is in stock, cannot see what the stock is worth, and cannot see
what the shop has taken. `PATCH /api/admin/species/:id/stock` and
`PUT /api/admin/species/:id/photo` exist and nothing calls them.

## Target

### `components/admin/Inventory.tsx`

A real table (this is one of the places where lines are correct, per the house rules).

Columns: species (glyph or photo, name, unit description), price per unit, stems per unit, stock,
stock value, photo, updated.

- Stock cell: a number input and a Save button per row, calling `setSpeciesStock`. Saves only when the
  value changed. Success shows a brief inline "Saved" in `inst-muted`, not a toast.
- Rows at `unitsInStock <= 3` carry the `inst-warn-tint` ground and `inst-warn-ink` text on the stock
  cell, because that is the thing the florist has to act on.
- Stock value per row is `unitsInStock * pricePerUnit`, formatted with `formatRupiah`.
- A summary line above the table: total stock value, species count, low count.
- Photo cell: a 40px `SpeciesGlyph` when there is no photo, the photo when there is, and a file input
  labelled "Replace photo" that calls `uploadSpeciesPhoto`. Rejects anything over 5 MB or not PNG/JPEG
  before sending, with the reason shown inline.
- Below `lg` the table becomes stacked rows, not a horizontally scrolling table.

### `components/admin/Money.tsx`

- Four period tiles: Today, Last 7 days, Last 30 days, All time. Each shows revenue at
  `inst-title-2` and the order count as the note.
- A 14-day strip: one column per day, height proportional to that day's revenue, the day label under
  every other column, today marked. A bar with zero revenue is a flat 2px baseline, not a gap.
  Drawn with divs. No chart library, because one 14-value strip does not justify a dependency in a
  Worker bundle.
- Three small facts: average order value, outstanding requests value (`pending.value`), stock value on
  hand (`stock.value`).
- Recent takings: the committed orders, newest first, with ref, buyer, date and final price.
- Empty state when there are no committed orders yet: say so plainly, do not draw an empty chart.

## Required Design

- Money shown is only what is committed. A requested order is outstanding, never takings. The screen
  says which is which.
- No invented comparison ("up 12% from last week"). There is no baseline to compare against.
- Numbers use `formatRupiah` and `tabular-nums` so columns align.
- Empty, loading and error states on both screens.
- 44px targets on every input and button, labels on every field.

## Tests

No suite. `bun run typecheck --cwd apps/web`, then in the browser: change one stock row and see the
landing page's stock number follow after the cache clears, and read the money totals against the orders
that exist.

## Done Criteria

- [ ] Inventory lists every species with stock, unit price and stock value
- [ ] Editing stock saves and the row reflects the new value
- [ ] Low stock rows are visibly marked
- [ ] Photo upload replaces the glyph with the uploaded photo
- [ ] Money totals match the committed orders
- [ ] The 14-day strip renders and does not overflow
- [ ] Both screens have empty, loading and error states
- [ ] No overflow at 390