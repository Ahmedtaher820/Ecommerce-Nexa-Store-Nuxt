# Nexa Store

Portfolio-quality Nuxt 3 e-commerce platform (spec v2 milestones M1–M10): bilingual EN/AR storefront, transactional cart/checkout, reviews, RBAC admin, Vitest + Playwright, SEO routes, and Sumaya-style documentation.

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

### Seed credentials (local only)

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
