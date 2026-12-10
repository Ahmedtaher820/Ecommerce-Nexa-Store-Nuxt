# Nexa Store

Portfolio-quality Nuxt 3 e-commerce platform (spec v2 milestones M1–M10): bilingual EN/AR storefront, transactional cart/checkout, reviews, RBAC admin, Vitest + Playwright, SEO routes, and Sumaya-style documentation.

## About this repository

Nexa Store is a portfolio application that shows how **Ahmed Taher** designs and ships full-stack product work: clear layering, typed contracts, bilingual UX, tests that assert real behavior, and documentation that stays next to the code.

The same engineering approach appears in his other project, **restaurant-saas** ([link to be added](#) — replace this placeholder with the public repo URL). Together, the two codebases are meant to demonstrate conventions across domains (e-commerce vs restaurant SaaS), not a single one-off demo.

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

```bash
npm install
copy .env.example .env   # set NUXT_SESSION_PASSWORD (≥ 32 chars)
npm run db:seed
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

### Seed credentials (local development only)

These accounts are created by `npm run db:seed` for **local demos and tests**. Do not reuse them in production. Rotate `NUXT_SESSION_PASSWORD` in every real environment.

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | `superadmin@nexa.local` | `SuperAdmin123!` |
| Admin | `admin@nexa.local` | `Admin123!` |
| Customer | `customer@nexa.local` | `Customer123!` |

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Nuxt dev server |
| `npm run build` | Production build → `.output` |
| `npm run preview` | Serve production build |
| `npm run db:seed` | Reset SQLite, push schema, seed catalog/users |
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

## Documentation

| Doc | Contents |
| --- | --- |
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
