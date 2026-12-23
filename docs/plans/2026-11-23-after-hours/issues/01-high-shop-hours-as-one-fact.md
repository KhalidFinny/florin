# Shop hours as one fact

**Severity:** High

## Current Problem

Opening hours exist nowhere in the code. `apps/web/src/features/landing/components/ShopClosed.tsx`
renders only when the catalogue returns no presets, so a closed shop and a stocked shop look
identical at 23:00. The hours themselves were copy in `PickupSection.tsx` (Tuesday to Sunday,
08:00 to 19:00) and that file has been deleted, so the rule now survives only in conversation.

`apps/api/wrangler.jsonc` carries `TIMEZONE: Asia/Jakarta` and `apps/web/src/shared/lib/shop-time.ts`
pins formatting to it, but nothing computes whether the shop is open.

## Target

One module that answers, for a given epoch millisecond:

- `isOpen(at): boolean`
- `nextOpen(at): number` — the next opening time, today if before close and the day is open
- `windowsAfter(at, count): { from: number; to: number }[]` — the next N collection windows,
  each two hours long inside opening hours

```ts
export type Hours = {
  days: number[];      // 0 = Sunday, Jakarta weekday
  openMinute: number;  // 8 * 60
  closeMinute: number; // 19 * 60
  makeMinutes: number; // 120
};
```

Hours come from wrangler vars (`OPEN_DAYS`, `OPEN_MINUTE`, `CLOSE_MINUTE`) so the florist's
holiday change does not need a deploy of logic, only a config change. Defaults match the
assumption in CONTEXT.

## Required Design

- Pure functions over `epochMs`. No `Date.now()` inside the module; the caller passes the clock,
  which is what makes a faked 23:00 testable.
- Pinned to Asia/Jakarta with the same offset approach as `shop-time.ts`, not the host zone.
- One copy of the rules. If the workspace cannot share a module between `apps/api` and
  `apps/web` without a new package, duplicate the file and add a comment naming the other copy
  and the fact that they must change together. Do not introduce a package for this.
- `/api/health` echoes the resolved hours and `isOpen` so the running config is inspectable.

## Tests

None added. Verify by calling the pure functions from a scratch script at fixed timestamps:
Sunday 07:59, Sunday 08:00, Sunday 18:59, Sunday 19:00, Monday 12:00 (closed day).

## Done Criteria

- [ ] `isOpen` is correct at the five boundary times above.
- [ ] `nextOpen` from Monday 12:00 returns Tuesday 08:00.
- [ ] `/api/health` reports hours and open state.
- [ ] No `Date.now()` inside the module.
- [ ] Typecheck clean.
