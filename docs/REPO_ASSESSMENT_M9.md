# Phase 1 — Repository assessment (M9/M10)

Snapshot before expanding QA against the detailed brief. Repo: `A:\Projects\nexa-store`, branch `cursor/milestones-8-11-ui-4e1c`.

## Stack / layout

| Area | Location |
| --- | --- |
| Nuxt `srcDir` | `app/` (pages, components, stores, services, composables) |
| Server | `server/` (`api`, handlers, services, repositories, validation, database) |
| i18n | `i18n/locales/{en,ar}.json`, strategy `prefix_except_default` |
| DB | Drizzle + libsql SQLite (`DATABASE_URL=file:./data/nexa.db`) |
| Auth | `nuxt-auth-utils` sessions + RBAC `requirePermission` |

## Routes (storefront + admin)

Public: `/`, `/shop`, `/shop/[slug]`, `/search`, `/login`, `/register`, `/cart`, `/checkout`  
Account (auth): `/account`, addresses, orders, wishlist, reviews  
Admin (admin middleware): `/admin`, products, categories, inventory, orders, customers, reviews, comments, discounts, reports  

SEO Nitro routes: `/robots.txt`, `/sitemap.xml`

## APIs

Auth, products (+ related, review-stats), categories, search/suggest, cart, wishlist, coupons/validate, addresses, orders/checkout, reviews (+ comments, report), newsletter, testimonials, admin\* (stats, products, categories, inventory adjust, orders status, customers, coupons, comments, reviews moderate, review-reports).

## Tests / scripts before this phase

- Vitest: `tests/unit/**`, `tests/api/**` (baseline reported 39; now 41 after API expansions)
- Playwright: `tests/e2e/workflows.spec.ts` (16 workflows), `seo-a11y.spec.ts`
- Scripts: `db:seed`, smoke-m5m6/m7m8, `capture-screenshots.mjs`, Sumaya docs check
- Build: `nuxt build` previously green

## Gaps vs detailed brief (to close)

| Requirement | Gap at assessment |
| --- | --- |
| axe-core Playwright a11y | Not installed / not wired |
| hreflang + admin noindex | Product/home OG/canonical exist; hreflang + admin robots missing |
| Lighthouse on production | Not measured yet |
| Viewport matrix + `docs/qa-evidence` | Screenshots script existed; structured QA evidence dir missing |
| Firefox/WebKit | Chromium-only intent; install only if disk allows |
| Extra M10 docs | Auth/permissions, testing, deployment, maintenance docs missing |
| `docs/FINAL_QA_REPORT.md` | Not written |
| Product related API | Nitro conflict `[slug].get.ts` vs `[slug]/` — fix in progress |

## Disk

Heavy assets on **A:** (`PLAYWRIGHT_BROWSERS_PATH`, npm cache). Rule: if free space blocks installs, **stop and report** — no risky C: cleanup.
