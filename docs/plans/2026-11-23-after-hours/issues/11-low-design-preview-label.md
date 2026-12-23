# Say the preview is a design, not a photograph

**Severity:** Low

## Current Problem

`Bouquet3D` renders the buyer's stems in real shop colours with real proportions, and nothing in
the interface says what that image is. A buyer who has composed in 3D and receives a bunch that
is close but not identical has been shown something that looked exact.

The 3D is already matte and stylised rather than photoreal, which is the right material for this.
What is missing is the sentence that frames it.

## Target

One line under the composer's preview, and the same idea on the receipt:

> A design preview. The florist matches this look with the stems that are freshest that morning.

Nothing about the render changes. No restyling, no new materials, no change to the palette, the
vase, or the tuning.

## Required Design

- Copy only. This issue must not touch `scene.ts`, the materials, `SHOP_TUNE`, or the palette.
  The look was chosen deliberately over several rounds and is not in scope.
- The line sits under the 3D canvas where the estimate already sits, so it reads as a caption on
  the preview rather than a disclaimer about the shop.
- Do not add a second disclaimer on the landing hero. The hero is showing a bunch, not promising
  one.
- No em dashes.

## Tests

None added. Verify by screenshot that the line renders under the preview at 1440 and 390 and that
the 3D is visually unchanged from the previous capture.

## Done Criteria

- [ ] The composer states that the preview is a design, not a photograph.
- [ ] The receipt repeats it in the buyer's own terms.
- [ ] No render, material, or tuning change appears in the diff.
- [ ] Typecheck and lint clean.
