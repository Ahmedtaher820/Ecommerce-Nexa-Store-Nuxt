# Nexa Architecture Decisions

Living log of decisions and intentional deviations from Sumaya369 / earlier proposals.

## Stack

| Decision | Choice | Why |
| --- | --- | --- |
| Framework | Nuxt **3** (not 4) | Locked by project brief; Sumaya uses Nuxt 4 — we mirror conventions, not version. |
| ORM | Drizzle + `@libsql/client` (SQLite) | Prisma was only a suggestion; better-sqlite3 native builds failed in this environment; libsql works reliably. |
| Auth | `nuxt-auth-utils` httpOnly sessions | Avoid JWT-in-localStorage; server-side session matches admin/customer middleware needs. |
| Validation | Zod on server | Shared parse helpers; no `any` in request boundaries. |
| i18n | `@nuxtjs/i18n` `prefix_except_default` (EN default, `/ar`) | Spec requires EN LTR + AR RTL with localized routes. |
| UI | Tailwind + custom tokens | Match mockup cream/charcoal/bronze; no Vuetify (Sumaya-specific). |
| Motion | `@vueuse/motion` + CSS page transitions | Spec allows Motion for Vue or GSAP; VueUse Motion is SSR-friendly, composable with Nuxt, and pairs with `prefers-reduced-motion` / `useReducedMotion`. |
| Admin authz | `requirePermission(event, PERMISSIONS.*)` on every admin handler | Role-only `requireAdminUser` is insufficient; fine-grained RBAC matches seeded permission matrix. |

## Domain

| Decision | Choice | Why |
| --- | --- | --- |
| Localization model | Bilingual columns (`nameEn` / `nameAr`) | Simpler queries for catalog; matches earlier locked decision. |
| RBAC | `roles` + `permissions` + `role_permissions`; user keeps `role` slug for session | Spec requires Super Admin / Admin / Customer; slug keeps session payloads small while permissions enable fine-grained checks. |
| Inventory | `inventory` + `inventory_movements` synced with variant `stock` | Spec requires movement history; variant stock remains convenient for cart checks. |
| Payments | `payments` rows marked `simulated: true` | Never store real card data; simulate card/COD explicitly. |
| Images | Rich local SVGs under `public/images/` (products, categories, hero/banners); absolute `dir.public` in `nuxt.config.ts` | Spec forbids broken remote URLs; relative `public` was not copied into `.output/public` with `srcDir: 'app'`, which made product cards look empty. |

## Deviations from Sumaya

- No Vuetify / no adapters-heavy cart actions yet — Nexa uses thinner services + stores; adapters can be added when UI models diverge.
- Server lives at repo-root `server/` with explicit `serverDir` because `srcDir: 'app'` would otherwise ignore it.
- Tests are first-class (Vitest) — Sumaya had none.

## Testing / QA (M9)

| Decision | Choice | Why |
| --- | --- | --- |
| Unit + API tests | Vitest against ephemeral SQLite files | Exercises real services/repos without mocking the ORM away |
| E2E | Playwright Chromium only | Spec lists 16 workflows; Chromium-only keeps disk cost down (`PLAYWRIGHT_BROWSERS_PATH` on `A:`) |
| Performance claims | Measure-only | Spec forbids claiming scores without measurement; no fabricated Lighthouse numbers |
| SEO delivery | Nitro routes for robots/sitemap + `useSeoMeta` / JSON-LD | Works with SSR without extra modules |

## Status notes

- Spec v2 milestone numbering supersedes the first brief’s M4–M11 labels.
- M1–M10 delivered locally on branch `cursor/milestones-8-11-ui-4e1c` (no remote push by agent).
- See `docs/IMPLEMENTED_VS_PLANNED.md` for honest gaps vs Definition of Done.
