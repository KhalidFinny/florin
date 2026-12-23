# 04, high, admin requests

## Severity

high

## Current Problem

The florist's actual job is invisible: no list of incoming requests, no way to see the bouquet the
buyer composed, and no way to confirm with a final price or refuse with a note. `confirm` and `reject`
exist on the API and nothing calls them.

## Target

`components/admin/Requests.tsx`, two columns on `lg` matching the comp: a 340px queue on the left and
the selected order on the right. Below `lg` the queue stacks above the detail, capped at 34svh.

### Queue

- Filter chips: All, New, Confirmed, Ready, Done. A chip is a real button that changes the query.
- Each row: buyer name, a second line with the stem count and fulfilment, and a status chip on the
  right. The whole row is the target, 44px minimum, selected row tinted.
- Selecting a row writes `?view=requests&ref=<ref>` so the choice is deep linkable.

### Detail

- Head: buyer name at `inst-title-2`, phone as a `tel:` link, a sentence with fulfilment and the
  requested time.
- The buyer's note, if any, in a tinted quote block.
- Bouquet preview: `<Bouquet slots={order.slots} label="..." />` from `#/components/Bouquet`, inside a
  soft card, max 300px wide. This is the same renderer the shop uses, so the florist sees the same
  arrangement the buyer saw.
- Lines: one row per species with stems, units and amount, then the estimate as the total. Reuse the
  existing line data from `order.lines`; do not re-quote on the client.
- Confirm form: final price (integer rupiah, prefilled with the estimate), ready at (`datetime-local`,
  prefilled two hours from now), optional staff note. One primary button.
- Refuse form: required note, one destructive button, behind a two-step confirm in place so a misclick
  cannot refuse an order.
- For an order that is already `confirmed`: a "Mark ready" action. For `ready`: "Collected" on a pickup
  order, "Delivered" on a delivery order, calling `setOrderStatus`.

## Required Design

- Every mutation invalidates `adminOrdersQuery`, `adminOrderQuery(ref)` and `adminOverviewQuery` so the
  queue, the detail and the dashboard agree.
- Mutation errors show inline, in the form, in `inst-destructive`. Never a browser alert.
- Buttons disable while pending and say what they are doing.
- 44px targets, visible focus, labels on every field, `Escape` not required (no overlay).
- Empty states: no requests at all, and nothing selected.
- The confirm price is parsed from digits only, so "Rp 130.000" typed by hand still works.

## Tests

No suite. `bun run typecheck --cwd apps/web`, then in the browser: confirm a seeded request and watch
stock drop in the inventory view; refuse a second one and check the note is required.

## Done Criteria

- [ ] The queue lists orders and the filter chips change the set
- [ ] Selecting an order shows the bouquet preview and the priced lines
- [ ] Confirming sends a final price and a ready time, and the row moves to Confirmed
- [ ] Refusing requires a note and moves the row to Rejected
- [ ] Confirmed orders can be marked ready, then collected or delivered
- [ ] Stock only changes on confirm
- [ ] Empty and error states exist
- [ ] No overflow at 390