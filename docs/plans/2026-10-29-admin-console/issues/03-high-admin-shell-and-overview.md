# 03, high, admin shell, tokens and overview

## Severity

high

## Current Problem

There is no `/admin` route, no instrument token set in `styles.css`, and no screen showing what the
shop is holding or earning. Everything below this issue needs the shell and the tokens.

## Target

### Tokens, in `apps/web/src/styles.css` `@theme`

Only what the brand layer does not already carry. Reuse `--color-green`, `--color-green-deep`,
`--color-ink`, `--color-line`, `--color-muted`, `--color-cream` where they fit.

```
--color-inst-ground: #f7f3f0      the grouped page ground
--color-inst-fill: #f1ece8        control backgrounds
--color-inst-accent-tint: #eaf0ec selected nav row, secondary emphasis
--color-inst-destructive: #a4343a
--color-inst-destructive-tint: #fdeced
--color-inst-warn-tint: #fff4e8   low stock
--color-inst-warn-ink: #7a4a12

--radius-inst-sm: 6px
--radius-inst-md: 8px
--radius-inst-lg: 12px

--text-inst-title-2: 1.375rem     22/28, 600
--text-inst-title-3: 1.25rem      20/25, 600
--text-inst-headline: 1.0625rem   17/22, 600
--text-inst-body: 0.9375rem       15/22, 400
--text-inst-subhead: 0.875rem     14/20
--text-inst-footnote: 0.8125rem   13/18
--text-inst-caption: 0.75rem      12/16
```

### `apps/web/src/routes/admin.tsx`

- `validateSearch` narrows `?view=` to `overview | requests | inventory | money`, default `overview`.
- `loader` prefetches `adminSessionQuery`; when authed it also prefetches `adminOverviewQuery`.
- `beforeLoad` is not used for the gate. The component reads the session query and renders
  `AdminLogin` when not authed, so there is no redirect and no loop.
- When authed, renders `AdminShell` with the current view and the matching screen.

### `components/admin/ui.tsx`

Shared atoms, tokens only, no hex: `Panel` (bordered white surface), `PanelHead` (title plus optional
trailing slot), `Stat` (label, value, optional note and tone), `Chip` (status, coloured by meaning),
`Button` (primary / quiet / destructive), `Field` (label, hint, input or textarea slot),
`Empty` (icon-free empty state: a title and one sentence).

### `components/admin/AdminLogin.tsx`

Centred card on the ground colour, 360px wide. Fraunces wordmark, one password field with a visible
label, one primary button. Shows a plain error line on failure, keeps the field focused. Real form
submit, `Enter` works.

### `components/admin/AdminShell.tsx`

- Sidebar 216px on `lg`, ground `inst-ground`, right hairline. Wordmark "Florin" in the display serif at
  22px in green, then four nav links with a live count beside Requests and Inventory. Selected row uses
  `inst-accent-tint` and green text, no border stripe.
- Below `lg` the sidebar becomes a horizontal scrollable row of the same four links under a 56px bar.
- Toolbar: page title at `inst-title-3`, a quiet "Sign out" button at the trailing edge.
- Content: `max-w-[1100px]`, 24px padding on desktop, 16px on mobile.

### `components/admin/Overview.tsx`

Four stat tiles in one row on desktop, two on mobile:
1. Needs confirming: `pending.count`, tone warn when above zero.
2. Today: `formatRupiah(money.today.revenue)` with the order count as the note.
3. Ready to hand over: count of `ready`.
4. Low stock: `stock.low.length` items, tone warn when above zero.

Below them, two panels side by side on desktop:
- "Waiting on you": the requested orders, each row a button that switches to `?view=requests&ref=`.
  Empty state when none.
- "Running low": `stock.low` rows with `stockLabel`. Empty state when none.

## Required Design

- Design read: ENERGY 1 / RHYTHM 1 / MOTION 1. Uniform, calm, hover states only.
- 4pt spacing, 44px minimum target on every link and button, visible focus from the global rule.
- One accent: green. Red only on the reject action. Amber only as a low-stock tint, never as text on
  white without the paired `inst-warn-ink`.
- No shadows on resting surfaces; the border and the tone step separate them.
- No gradient, no glass, no arrow icons, no em dash.
- Empty, loading and error states on every panel that reads data.

## Tests

`bun run typecheck --cwd apps/web`. Then the browser click-through in `plan.md`.

## Done Criteria

- [ ] Instrument tokens exist in `styles.css` and no admin component uses a raw hex
- [ ] `/admin` without a session shows the login form, with one it shows the shell
- [ ] All four nav links change the view and the URL
- [ ] Overview numbers come from `GET /api/admin/overview`
- [ ] Both overview panels have empty states
- [ ] No horizontal overflow at 390