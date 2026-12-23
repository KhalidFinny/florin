# The florist's morning queue

**Severity:** Medium

## Current Problem

`apps/api/src/modules/admin.ts` lists requests by `createdAt` descending. Overnight, that puts
the most time-critical requests at the bottom: a 23:00 order for an 08:00 collection sits below
three orders placed at 07:50.

`RequestList.tsx` shows nothing about a request that arrived while the shop was shut, and
`ConfirmForm.tsx` opens with an empty `readyAt` even though the buyer already chose a window.

## Target

- Overnight requests sort to the top of the requested queue, oldest first within that group.
- `RequestList` marks them: "Arrived 23:14, shop shut" with the window the buyer asked for and
  the fact that the stems are held.
- `ConfirmForm` defaults `readyAt` to the buyer's window rather than an empty field.
- The list shows held orders distinctly, because a held order has already removed stock and the
  florist should see why the shelf reads one bunch short.

## Required Design

- Sorting is a query concern in `admin.ts`, not a client sort, so the first page is right.
- The marker is derived from stored fields (`afterHours`, `createdAt`, `pickupFrom`), never from
  comparing the current clock, so a request does not change appearance as the day goes on.
- No new statuses. An overnight request is `requested` like any other; it is only louder.
- Rejection stays in `RejectForm`, which already takes a reason. Do not add a second path.
- Because issue 05 releases stock on reject, the florist can refuse an overnight request and the
  stems return immediately. That is worth saying in the UI so the florist trusts it.

## Tests

None added. Verify by seeding one request at a faked 23:00 and one at a faked 07:50 and checking
the overnight one sorts first and carries the marker.

## Done Criteria

- [ ] An overnight request appears above a same-morning request.
- [ ] The marker, the window, and the held state are visible without opening the request.
- [ ] Confirming defaults `readyAt` to the buyer's window.
- [ ] Typecheck and lint clean.
