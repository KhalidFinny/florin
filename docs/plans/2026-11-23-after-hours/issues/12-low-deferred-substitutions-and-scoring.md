# Deferred: substitutions and post-pickup scoring

**Severity:** Low

## Current Problem

Two ideas from the same list are worth recording and not building now.

**A substitution list** (rose to spray rose) would let the florist swap a stem and tell the buyer
what changed. It needs a table, an admin picker, and a buyer notification.

**Post-pickup scoring** would ask "did it match your design" and accumulate a reliability score
per species, so the shop learns which stems are safe to show as confirmed.

## Target

Nothing is built here. The decisions are written down with the reason.

### Substitutions

Half of this already exists. `apps/api/src/modules/admin.ts` has the confirm step and
`apps/web/src/features/admin/components/requests/ConfirmForm.tsx` takes the final price and time,
so the "florist confirms the stems" handshake is live. What is missing is the substitution itself.

The photo from issue 10 covers most of the value first: if a stem was swapped, the photo is how
the buyer finds out, and it does so before they arrive rather than as an apology afterwards. Build
the photo, see whether substitutions still hurt, and only then add the table.

A substitution also needs a pricing rule that does not exist yet: spray rose costs less than rose,
so a swap changes the total the florist already quoted. That is a conversation about money, not a
list of names.

### Post-pickup scoring

The idea is sound and the data model is easy: log the answer against the order's lines.

It is deferred because it produces nothing on a shop with no orders. A reliability score needs
volume to mean anything, and a study case has none, so the feature would ship as an empty table
and a number nobody can trust. It also needs a way to ask the buyer, which is a messaging channel
this shop does not have.

Revisit when there are real orders to score.

## Required Design

- If picked up later, each gets its own dated plan folder under `docs/plans/`.
- A substitution must resolve to a real species row, so the quote stays correct. No free text.
- Any substitution changes the estimate, so it must go through the same confirm step, not around
  it.

## Tests

Not applicable.

## Done Criteria

- [ ] This note exists and the reasoning is visible.
- [ ] No substitution table, no scoring column, no feedback prompt appears in this plan's diff.
