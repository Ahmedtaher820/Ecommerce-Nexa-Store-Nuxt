# Implemented vs planned (honest)

Status against **spec v2** Definition of Done after M9+M10 work.

## Implemented

- Nuxt 3 SSR app with EN/AR + RTL/LTR
- Drizzle + SQLite schema, seed (≥8 categories, ≥40 products, variants, reviews, orders, coupons, inventory)
- Auth (register/login/logout), httpOnly sessions, RBAC permissions on admin APIs
- Storefront: home sections, listing+filters+SSR, search+suggestions, product details+gallery zoom, cart, wishlist, checkout (simulated payment), account orders/reviews/addresses/wishlist
- Reviews: create/edit/delete own, sort/filter, distribution, verified purchase gate, report + admin moderation/reports
- Admin: overview, products CRUD (incl. edit UI), categories, inventory adjust, orders status, customers, reviews/comments, coupons, reports, mobile drawer
- Motion: hero/page transitions + reduced-motion
- SEO: page meta, OG, canonical, Product/Organization JSON-LD, `/sitemap.xml`, `/robots.txt`
- Tests: Vitest unit + API; Playwright E2E for the 16 named workflows; basic a11y probes
- Docs: README, ARCHITECTURE (Mermaid), ADR, API, component guidelines, `.env.example`, security review, screenshots folder
- Production `nuxt build`

## Partial / known gaps

| Area | Gap |
| --- | --- |
| Performance | No Lighthouse/Web Vitals numbers claimed — not measured in a controlled lab run this milestone |
| A11y | Keyboard + labels + landmarks covered in smoke E2E; no axe/WCAG full audit suite |
| Rate limiting / CSP / CSRF tokens | Documented as residual risk; not shipped |
| Admin product SEO fields UI | Schema/API support exists; rich SEO metadata editor in admin is minimal |
| Nested category management UX | Parent field supported in model; admin UI is flat CRUD |
| Conversion rate KPI | Only shown when underlying data exists; not fabricated |
| Guest cart | Cart/checkout require auth (anonymous wishlist handling is limited) |
| Charts library polish | Overview uses backend series; visual chart is functional not polished analytics suite |
| Image CDN / Nuxt Image everywhere | `@nuxt/image` installed; many surfaces still use plain `<img>` + local SVG placeholders |
| Real payment providers | Intentionally simulated only |
| Sumaya docs | Enforced on target set; keep running check after new files |

## Planned / out of scope for this delivery

- Live payment gateway (Stripe/Moyasar/etc.)
- Multi-warehouse inventory
- Email/SMS transactional notifications
- Full marketing CMS for home promos beyond seeded/admin product flags
- Mobile native apps
- Horizontal scaling beyond single SQLite file (would need Postgres + object storage)
