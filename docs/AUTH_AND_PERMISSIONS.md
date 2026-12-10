# Authentication and permissions

## Auth flow

1. `POST /api/auth/register` or `POST /api/auth/login` validates body with Zod, verifies/hashes password (`bcryptjs`).
2. Server sets an **httpOnly** session cookie via `nuxt-auth-utils` (`NUXT_SESSION_PASSWORD`, ≥ 32 chars).
3. `GET /api/auth/me` returns the current user or anonymous state.
4. `POST /api/auth/logout` clears the session.

Client: `useAuthService` + `AuthStore` (Pinia). UI middleware:

| Middleware | Effect |
| --- | --- |
| `auth` | Requires logged-in user; redirect to `/login` |
| `guest` | Login/register only when logged out |
| `admin` | Requires admin-capable role for admin layout routes |

## Roles (seeded)

| Role | Typical access |
| --- | --- |
| `super_admin` | Full permission set |
| `admin` | Catalog, inventory, orders, customers, reviews, coupons, analytics |
| `customer` | Own cart, wishlist, addresses, orders, reviews |

Permission string constants: `server/constants/permissions.ts`.  
Matrix: `roles` + `permissions` + `role_permissions` tables.

## Server enforcement

- Customer handlers: `requireAuthUser(event)`.
- Admin handlers: `requirePermission(event, PERMISSIONS.*)` — **not** role-string checks alone.
- Ownership: orders/addresses/reviews scoped by `userId`.

### Status codes

| Code | Meaning |
| --- | --- |
| 401 | No session / unauthenticated |
| 403 | Authenticated but missing permission (or forbidden business rule) |
| 400/422 | Validation failures |

UI hiding of admin links is **never** a security boundary.

## Adding a permission safely

1. Add key to `PERMISSIONS` constants.
2. Seed / migrate `permissions` + `role_permissions`.
3. Call `requirePermission` in the handler.
4. Add/adjust Vitest authz coverage.
5. Optionally gate UI affordances — still enforce on the server.

## Local credentials (dev only)

See README / `.env.example`. Never reuse seed passwords in production.
