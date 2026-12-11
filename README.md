# Nexa Store

Portfolio-quality Nuxt 3 e-commerce platform (spec v2 milestones M1–M10): bilingual EN/AR storefront, transactional cart/checkout, reviews, RBAC admin, Vitest + Playwright, SEO routes, and Sumaya-style documentation.

## About this repository

Nexa Store is a portfolio application that shows how **Ahmed Taher** designs and ships full-stack product work: clear layering, typed contracts, bilingual UX, tests that assert real behavior, and documentation that stays next to the code.

The same engineering approach appears in his other project, **[restaurant-saas](https://github.com/Ahmedtaher820/restaurant-saas)**. Together, the two codebases are meant to demonstrate conventions across domains (e-commerce vs restaurant SaaS), not a single one-off demo.

## Engineering practices used

Concrete practices applied in **this** repository (with paths). For the fuller convention set, see [`docs/SUMAYA_ENGINEERING_GUIDE.md`](docs/SUMAYA_ENGINEERING_GUIDE.md) and [`NEXA_ARCHITECTURE_DECISIONS.md`](NEXA_ARCHITECTURE_DECISIONS.md).

### SOLID (only where the code shows it)

| Principle | Evidence in Nexa |
| --- | --- |
| **Single Responsibility** | Nitro handlers stay thin (`server/handlers/products/productHandlers.ts`); business rules live in `server/services/*`; persistence in `server/repositories/*`. |
| **Open/Closed** | Product sort behavior is extended via `sortClause()` in `server/repositories/productsRepository.ts` without rewriting the list query core. |
| **Interface Segregation** | Fine-grained RBAC keys in `server/constants/permissions.ts` — admin handlers call `requirePermission(event, PERMISSIONS.*)` for the capability they need, not a single “isAdmin” blob. |
| **Dependency Inversion** | Server services depend on repository modules (`productsRepository`, `ordersRepository`, …) rather than embedding SQL; the client depends on `useXService` facades instead of scattered `$fetch` calls. |

*(Liskov Substitution is not called out separately — there is no class hierarchy worth claiming.)*

### Design patterns & structure actually present

- **Layered server API** — `server/api/*` → handlers → services → repositories → Drizzle schema (`server/database/schema.ts`).
- **Repository pattern** — e.g. `server/repositories/productsRepository.ts`, `ordersRepository.ts`, `reviewsRepository.ts`.
- **Service / facade over HTTP** — `app/services/useProductService.ts`, `useCartService.ts`, `useAuthService.ts` wrap `useApi()` / `$fetch`.
- **Strategy (sort / filter)** — list sorting and availability filters in `productsRepository.list`; client query building in `app/utils/formatMoney.ts` (`buildProductQuery`) + `app/composables/useFilters.ts`.
- **Composition over inheritance** — Vue SFCs + composables (`useLocalized`, `useFilters`, `useMotionPresets`) instead of component class trees.
- **Observer-style reactivity** — Pinia setup stores (`app/stores/*`) and `watch(() => route.query, …)` on `app/pages/shop/index.vue` to keep filters URL-synced.
- **Zod at the boundary** — `server/validation/product.ts` and related schemas; parsed in handlers via shared helpers in `server/utils/parse.ts`.

### Cross-cutting practices

| Practice | Where |
| --- | --- |
| **Separation of concerns** | Pages compose UI; stores hold client session/cart UI state; server owns authoritative cart/order/price logic. |
| **Pinia setup stores** | `app/stores` (auth, cart) — not Options API stores. |
| **SSR + `useAsyncData`** | Shop/home catalog fetches (e.g. `app/pages/shop/index.vue`) with keys that react to query changes. |
| **i18n + RTL** | `@nuxtjs/i18n` with `prefix_except_default`; locales in `i18n/locales/en.json` & `ar.json`; logical CSS (`ms`/`me`/`start`/`end`). |
| **RBAC** | Seeded roles/permissions; `requirePermission` on admin routes — see `docs/AUTH_AND_PERMISSIONS.md`. |
| **Testing** | Vitest unit/API (`tests/unit`, `tests/api`); Playwright workflows + shop filter regressions (`tests/e2e`); Sumaya docs check (`scripts/ensure-sumaya-docs.mjs`). |
| **Sumaya-style docs** | Section banners + `@description` on components/pages/composables/services/handlers — enforced by tests. |
| **Accessibility** | Labeled controls, drawer/dialog close affordances, axe suite (`tests/e2e/axe-a11y.spec.ts`), focus-visible styles on header icons. |
| **Security posture** | httpOnly sessions (`nuxt-auth-utils`), bcrypt passwords, no real card storage (simulated payments), server-side permission checks — see `docs/SECURITY_REVIEW.md`. Residual risks are documented there honestly. |

## Stack

- Nuxt 3 · Vue 3 Composition API · TypeScript · Pinia setup stores · Tailwind
- `@nuxtjs/i18n` (EN LTR default, `/ar` RTL)
- Drizzle ORM + `@libsql/client` (SQLite)
- Zod validation · `nuxt-auth-utils` sessions · bcrypt
- `@vueuse/motion` + CSS page transitions
- Vitest · Playwright (Chromium)

## Quick start

**Prerequisites:** Node.js **20+** (22/24 also fine) and npm 10+.

```bash
git clone https://origin.cursor.com/git/ahmed-taher/Ecommerce-Nexa-Store-Nuxt.git
cd Ecommerce-Nexa-Store-Nuxt
npm install
copy .env.example .env   # Windows — or: cp .env.example .env
# Edit .env and set NUXT_SESSION_PASSWORD to a random string ≥ 32 characters
npm run db:seed
npm run dev
```

Then open:

- English (default): [http://localhost:3000](http://localhost:3000)
- Arabic (RTL): [http://localhost:3000/ar](http://localhost:3000/ar)

## Admin dashboard access

These accounts come from `scripts/seed.ts` / `npm run db:seed`. They are for **local development and demos only** — never reuse them in a public deployment. Rotate `NUXT_SESSION_PASSWORD` in every real environment.

### Seed credentials

| Role | Email | Password | Dashboard |
| --- | --- | --- | --- |
| Super Admin | `superadmin@nexa.local` | `SuperAdmin123!` | [/admin](http://localhost:3000/admin) · [/ar/admin](http://localhost:3000/ar/admin) |
| Admin | `admin@nexa.local` | `Admin123!` | same |
| Customer (storefront demo) | `customer@nexa.local` | `Customer123!` | account area only (no admin) |

**Demo coupon (checkout):** `WELCOME10` (10% off, min subtotal $50).

### How to log in to the admin dashboard

1. Start the app (`npm run db:seed` once, then `npm run dev`).
2. Open [http://localhost:3000/login](http://localhost:3000/login) (or `/ar/login` for Arabic).
3. Sign in with `superadmin@nexa.local` / `SuperAdmin123!` or `admin@nexa.local` / `Admin123!`.
4. Go to [http://localhost:3000/admin](http://localhost:3000/admin) (or `/ar/admin`), or open the account menu and use the **Admin** link when signed in as an admin role.
5. You should land on the admin overview (products, orders, inventory, etc.).

Customers use the same `/login` flow, then `/account` — they receive **403** on `/admin` and admin APIs.

## Deploy on Vercel

Nuxt/Nitro auto-detects the Vercel preset. **Do not use the local `data/` SQLite file on Vercel** — serverless filesystems are ephemeral. Use Turso (hosted libsql) instead. Local default remains `file:./data/nexa.db`.

### Exact environment variables (Vercel project → Settings → Environment Variables)

| Variable | Required | Example / notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | `libsql://your-db-name-your-org.turso.io` |
| `TURSO_AUTH_TOKEN` | Yes (remote) | Turso DB auth token (never commit) |
| `NUXT_SESSION_PASSWORD` | Yes | Random string ≥ 32 characters |
| `NUXT_SESSION_COOKIE_SECURE` | Yes (prod) | `true` behind HTTPS |
| `NUXT_PUBLIC_SITE_URL` | Yes | `https://your-app.vercel.app` (or custom domain) |
| `NUXT_PUBLIC_APP_NAME` | Optional | Defaults to `Nexa Store` |

`DATABASE_AUTH_TOKEN` is accepted as an alias for `TURSO_AUTH_TOKEN`.

### Auto bootstrap (preferred)

On cold start the server **ensures the Turso schema** (fast) and kicks off a **background seed** only when the catalog is empty. HTTP requests are **never blocked** waiting for the full seed. A populated catalog is never overwritten.

Check: `GET https://your-app.vercel.app/api/health` → `{ data: { ok: true, products: 64, seed: "complete" } }`.

Vercel functions run in **`fra1`** (Frankfurt) via `vercel.json` to stay close to Turso `eu-central-1`.

### Manual Turso schema + seed (required once for a fresh / partial DB)

Serverless backgrounds can still be killed mid-seed (you may see categories but `products: 0`). Run **once** from your laptop with the **same** Turso credentials as Vercel in `.env` (never commit):

```bash
# Required in .env:
# DATABASE_URL=libsql://YOUR-DB-YOUR-ORG.turso.io
# TURSO_AUTH_TOKEN=...

# Wipes that Turso DB, pushes schema, seeds 64 products (safe for empty/partial demo DBs)
npm run db:seed:remote
```

Or trigger seed on the deployed app (uses `SETUP_SECRET` or falls back to `NUXT_SESSION_PASSWORD`; may still hit plan time limits):

```bash
curl -X POST "https://nexa-ecommerce-mu.vercel.app/api/setup/seed" ^
  -H "x-setup-secret: YOUR_SETUP_SECRET_OR_SESSION_PASSWORD"
```

Then confirm: `GET /api/health` → `products: 64`, `seed: "complete"`.

Seed passwords are demo-only — change them before a public launch.

Runtime note: `server/database/connection.ts` opens a remote client when `DATABASE_URL` starts with `libsql://` or `https://`; otherwise it uses the local file DB. On Vercel, a `file:` DATABASE_URL is rejected — Turso is required.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Nuxt dev server |
| `npm run build` | Production build → `.output` |
| `npm run preview` | Serve production build |
| `npm run db:seed` | Reset DB, push schema, seed catalog/users (file or Turso via env) |
| `npm run db:push:remote` | Push schema to whatever `DATABASE_URL` + `TURSO_AUTH_TOKEN` point at |
| `npm run db:seed:remote` | Seed only (no reset) against `DATABASE_URL` |
| `npm run db:migrate` | Push Drizzle schema (`drizzle-kit push`) |
| `npm run test` | Vitest unit + API tests |
| `npm run test:e2e` | Playwright E2E (expects server on `PLAYWRIGHT_BASE_URL`) |
| `npm run test:e2e:install` | Install Chromium into `PLAYWRIGHT_BROWSERS_PATH` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `nuxt typecheck` |

### Disk tip (Windows)

If `C:` is low on space:

```bash
npm config set cache A:\npm-cache
set PLAYWRIGHT_BROWSERS_PATH=A:\playwright-browsers
npm run test:e2e:install
```

## Troubleshooting

### `EBUSY: resource busy or locked` on `npm run db:seed` (Windows)

SQLite keeps `data/nexa.db` open while `npm run dev` or a Nitro preview (`node .output/server/index.mjs`) is running. On Windows, unlinking that file fails with `EBUSY`.

`scripts/reset-db.ts` now:

1. Tries to delete the DB + WAL/SHM files
2. If the file is locked, falls back to dropping all user tables through `@libsql/client` so `drizzle-kit push` + seed can rebuild in place

If reset still fails, stop the process holding the DB (dev/preview) and retry. Prefer not leaving orphaned preview servers running after local QA.

## Tests

```bash
npm run test
# terminal 1 (after build):
npm run build && npm run preview -- --port 3001
# terminal 2:
set PLAYWRIGHT_BROWSERS_PATH=A:\playwright-browsers
set PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001
npm run test:e2e
```

## Backend guide (Arabic)

Full beginner-friendly backend walkthrough (API routes, database, auth, env vars, Vercel, troubleshooting) in simple Arabic:

→ **[`docs/BACKEND_GUIDE.md`](docs/BACKEND_GUIDE.md)**

## Documentation

| Doc | Contents |
| --- | --- |
| `docs/BACKEND_GUIDE.md` | Arabic backend guide for non-specialists |
| `ARCHITECTURE.md` | Layers, Mermaid diagrams, request flow |
| `NEXA_ARCHITECTURE_DECISIONS.md` | Decisions + deviations |
| `API_DOCUMENTATION.md` | Endpoint catalogue |
| `COMPONENT_GUIDELINES.md` | UI + Sumaya docs rules |
| `docs/AUTH_AND_PERMISSIONS.md` | Auth flow, RBAC, 401 vs 403 |
| `docs/TESTING.md` | Vitest, Playwright, axe, SEO, perf |
| `docs/DEPLOYMENT.md` | Production build/start/rollback |
| `docs/MAINTENANCE.md` | How to extend pages/APIs/permissions |
| `docs/SUMAYA_ENGINEERING_GUIDE.md` | Engineering conventions |
| `docs/SECURITY_REVIEW.md` | Security review + residual risks |
| `docs/IMPLEMENTED_VS_PLANNED.md` | Honest shipped vs deferred list |
| `docs/FINAL_QA_REPORT.md` | M9+M10 DoD evidence report |
| `docs/qa-evidence/` | Playwright screenshot evidence + index |
| `docs/screenshots/` | EN/AR storefront + admin captures |

## Screenshots

See `docs/screenshots/` (`storefront-en.png`, `storefront-ar.png`, `shop-en.png`, `shop-ar.png`, `admin-en.png`, `admin-ar.png`). Regenerate with a running preview server:

```bash
set SMOKE_BASE=http://127.0.0.1:3001
set PLAYWRIGHT_BROWSERS_PATH=A:\playwright-browsers
node scripts/capture-screenshots.mjs
```
