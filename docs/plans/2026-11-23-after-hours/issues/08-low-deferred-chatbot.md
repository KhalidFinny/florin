# Deferred: a chatbot

**Severity:** Low

## Current Problem

Nothing is built here. This records a decision so it is not reopened by accident during the
hours work, and so the next reader knows what was considered.

## Target

Nothing. The decision is written down.

The Singapore examples measure two different things, and only one is this plan.

**Answering questions faster** is what those case studies actually improved: 25 seconds instead
of four hours. That is a pre-sale problem, and it is a real one.

**Being open at 23:00** is what this plan fixes, with holds and windows. A chatbot cannot put
stems in a cooler.

The honest scope for a chatbot on this site is narrow: answer "do you have lilies", "how much is
delivery to Kemang", "what time do you open", grounded in `/api/catalogue` and the hours module
from issue 01. It must never invent stock or promise a price, because the florist confirms the
price.

That is a separate build: a per-message cost, a moderation surface, and a prompt that can be
wrong in front of a buyer. It should not delay holds, which deliver most of the value with no
running cost.

## Required Design

- If picked up later, it gets its own dated plan folder under `docs/plans/`.
- It reads the hours module from issue 01. Never give it a second copy of opening times.
- It reads live stock from the same catalogue the hold system keeps accurate. A chatbot that
  quotes stale stock would undo the entire point of issue 02.
- It may never state a final price.

## Tests

Not applicable.

## Done Criteria

- [ ] This note exists and the decision is visible.
- [ ] No chatbot, no API key, no prompt text appears in this plan's diff.
