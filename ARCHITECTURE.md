# Architecture

Nexa Store is a Nuxt 3 SSR e-commerce app with a bilingual (EN/AR) storefront and a permission-gated admin.

## High-level

```mermaid
flowchart LR
  Browser["Browser EN/AR"] --> Nuxt["Nuxt 3 SSR app/"]
  Nuxt --> Pinia["Pinia client stores"]
  Nuxt --> Services["app/services HTTP"]
  Services --> API["server/api"]
  API --> Handlers["handlers"]
  Handlers --> Domain["services"]
  Domain --> Repos["repositories"]
  Repos --> DB[(SQLite via Drizzle/libsql)]
```

## Directory map

| Path | Responsibility |
| --- | --- |
| `app/` | Nuxt `srcDir`: pages, layouts, components, composables, stores, services, interfaces |
| `server/` | Explicit `serverDir`: `api`, handlers, services, repositories, database, validation, utils |
| `i18n/` | Locale JSON + `i18n.config.ts` |
| `scripts/` | Seed, DB reset, smoke, screenshots, Sumaya docs enforcement |
| `tests/unit` | Vitest unit tests |
| `tests/api` | Vitest service/API-level tests against ephemeral SQLite files |
| `tests/e2e` | Playwright Chromium workflows |
| `docs/` | Guides, screenshots, security notes |

## Request flow

```mermaid
sequenceDiagram
  participant UI as Vue page/component
  participant Svc as app/services
  participant API as server/api route
  participant H as handler
  participant Dom as server service
  participant R as repository
  participant DB as SQLite
  UI->>Svc: typed call
  Svc->>API: $fetch /api/...
  API->>H: thin export
  H->>H: Zod parse + authz
  H->>Dom: business rules
  Dom->>R: persistence
  R->>DB: Drizzle SQL
  DB-->>UI: ok(data, meta)
```

## Auth and authorization

- Sessions: `nuxt-auth-utils` httpOnly cookies.
- Storefront protected routes: `middleware/auth`.
- Admin UI: `middleware/admin` + `layout: admin`.
- Admin APIs: `requirePermission(event, PERMISSIONS.*)` — never trust client role claims alone.

## State strategy

- **Server state**: `useAsyncData` / services for catalog, orders, reviews, admin lists.
- **Pinia**: session user, cart interactions, wishlist UI helpers, notifications/preferences as needed.
- Avoid duplicating server lists into Pinia.

## i18n and RTL

- Strategy: `prefix_except_default` (`en` default, `/ar` prefix).
- Content: bilingual columns (`nameEn` / `nameAr`) with `useLocalized()`.
- `html lang` + `dir` switch with locale.

## Pricing constants

Shared shipping/tax rates live in `server/constants/pricing.ts` and `app/constants/pricing.ts` so checkout UI preview matches server totals (server remains source of truth).

## Related docs

- `NEXA_ARCHITECTURE_DECISIONS.md` — decisions and deviations
- `API_DOCUMENTATION.md` — endpoint catalogue
- `COMPONENT_GUIDELINES.md` — UI conventions + Sumaya docs format
- `docs/SUMAYA_ENGINEERING_GUIDE.md` — engineering conventions distilled from Sumaya369
