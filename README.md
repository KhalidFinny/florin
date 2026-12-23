# Florin

Monorepo: frontend (React + Vite) + backend (NestJS). Package manager: **Bun**.

## Setup

```bash
bun install
```

## Scripts

| Perintah | Deskripsi |
|----------|-----------|
| `bun run dev` | Jalankan frontend (Vite) di http://localhost:5173 |
| `bun run dev:backend` | Jalankan backend (NestJS) di http://localhost:3000 |
| `bun run dev:all` | Jalankan backend dan frontend sekaligus |
| `bun run build` | Build frontend dan backend |

## Struktur folder

**Frontend** (`apps/frontend/src/`)

```
src/
  index.css         # global styles
  main.tsx          # entry + providers
  app/              # wiring aplikasi (router, query client, layout)
    router.tsx
    queryClient.ts
    RootLayout.tsx
  features/         # dipisah per domain/fitur
    user/
      components/   # UI components (TSX)
        UserPage.tsx
      hooks/        # custom hooks & logic (TS)
        useHealth.ts
      api.ts        # API calls
      routes.tsx    # route definitions
    admin/
      components/   # UI components (TSX)
        AdminPage.tsx
      routes.tsx    # route definitions
  shared/           # reusable lintas fitur
    lib/
      http.ts
```

**Backend** (`apps/backend/src/`)

```
src/
  main.ts           # bootstrap server
  app.module.ts     # root module (registrasi modules/*)
  modules/
    health/
      health.module.ts
      health.controller.ts
```

- **apps/frontend** – React 19, Vite, TanStack Router, TanStack Query. Proxy `/api` → backend.
- **apps/backend** – NestJS, prefix global `api` (http://localhost:3000/api).

## Menjalankan dari root

```bash
bun install
bun run dev:backend   # terminal 1
bun run dev           # terminal 2
```

Lalu buka http://localhost:5173 (User) dan http://localhost:5173/admin (Admin).
