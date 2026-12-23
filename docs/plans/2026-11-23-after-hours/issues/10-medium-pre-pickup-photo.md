# Photo of the finished bunch before pickup

**Severity:** Medium

## Current Problem

The buyer composes in 3D and then waits. Between submitting and arriving there is nothing, so
the model-versus-reality gap is widest exactly when the buyer is most anxious. If the florist
substituted a stem, the buyer finds out on the doorstep.

Nothing in the order carries a picture. `apps/api/src/modules/photos.ts` serves R2 already and
`PUT /species/:id/photo` in `admin.ts` shows the upload pattern, so the plumbing exists and is
simply not used for orders.

## Target

- `orders` gains `photoKey` (nullable).
- The florist can attach a photo to a confirmed order from the admin request view, reusing the
  existing upload handler's shape: multipart, 5 MB limit, R2 key, return `/api/photos/<key>`.
- The buyer's tracking view shows the photo with "Here is your bunch" once it exists.
- A confirmed order with no photo and a pickup window inside two hours is flagged in the admin
  queue as "photo due".

## Required Design

- Reuse the R2 bucket and the `/api/photos/*` route. Do not add a second image pipeline, and do
  not make the bucket public.
- Key prefix `orders/<ref>/<timestamp>.<ext>` so an order's photos are grouped and a retake does
  not overwrite the first.
- The photo is the florist's, not a customer upload. Buyers never post images here.
- The "photo due" flag is a query over `readyAt`, not a scheduled push. A cron that sends
  messages is out of scope; the florist sees the queue when they open it.
- If a substitution happened, the photo is the message. Do not build a second substitution
  notification path for it.
- No photo is required to confirm. A florist with their hands full must never be blocked from
  moving an order forward.

## Tests

None added. Verify by attaching a photo to a local order and confirming the tracking view renders
it, and that a 6 MB upload is refused with 413.

## Done Criteria

- [ ] An admin can attach a photo to a confirmed order.
- [ ] The buyer sees it on the tracking view.
- [ ] Orders without a photo are flagged when pickup is close.
- [ ] Oversized uploads are refused.
- [ ] Typecheck and lint clean.
