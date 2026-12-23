# Florin: how this repo is built

## Layout

`apps/web/src` is organised by feature, not by file type:

```
shared/            cross-feature code, no feature imports here
  api/             server functions and their query options
  domain/          the types the API returns
  hooks/           hooks with no feature owner
  lib/             pure helpers (formatting, cn, time)
  ui/              brand atoms shared by features (Button, Section)
features/<name>/
  api/             server functions and query options for that feature
  components/      one concern per file, grouped in subfolders by screen
  hooks/           stateful logic, kept out of the markup
  lib/             pure data and helpers for that feature
routes/            TanStack Router files only: loader, search, composition
```

Feature folders: `landing`, `bouquet`, `admin`. A feature may import from `shared` and from
another feature's components when those are genuinely shared (`bouquet` renders in the catalogue
and the admin).

Rules:

- Components hold markup. Data fetching, mutations and stateful behaviour live in `hooks/` or `api/`.
- No component over ~150 lines; if it grows, the parts are separate components.
- Every primitive exists once. `Button` in `shared/ui` for the shop, the admin's own button in
  `features/admin/components/ui` for the HIG layer, because the two layers have different rules.
- No comments that restate the code. One line only for a non-obvious reason.

## Colour

60/30/10, recorded in `apps/web/src/styles.css`:

- **60 forest** is the ground. It is a graded scale (`forest-950..500`), never a single flat fill.
  Depth comes from the `.hero-surface`, `.raised` and `.recess` utilities plus the page level
  gradient, not from extra colours.
- **30 cream** is the paper sheet (`.sheet-cream`) and the type on the forest. `mist` is the
  secondary type on forest.
- **10 lemon** is the only loud material: primary action, the active pick, focus ring, sold out.
  Lemon never carries body text and never sits on cream (1.2:1).

The admin keeps its own light instrument surface on `inst-ground`; it does not sit on forest.

## Commands

`bun run dev` (api 8787 + web 3010), `bun run build`, `bun run typecheck`, `bun run lint` from
`apps/web`. Do not run tests, e2e or deploy without being asked.
