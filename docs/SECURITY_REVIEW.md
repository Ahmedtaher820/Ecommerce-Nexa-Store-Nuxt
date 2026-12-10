# Security review (M9)

Honest review of Nexa Store security posture against spec v2. Not a penetration test.

## Implemented

| Control | Status | Notes |
| --- | --- | --- |
| Password hashing | Yes | `bcryptjs` in auth service / seed |
| HttpOnly session cookies | Yes | `nuxt-auth-utils` |
| Server-side authz | Yes | `requireAuthUser` / `requirePermission` on protected handlers |
| RBAC permissions | Yes | Super Admin / Admin / Customer permission matrix; admin APIs use permissions, not role-only checks |
| Input validation | Yes | Zod at handler boundary (`parseBody` / `parseQuery` / `parseParams`) |
| SQL injection mitigation | Yes | Drizzle parameterized queries |
| XSS baseline | Partial | Vue escaping by default; user review/comment HTML is text-rendered |
| Client price trust | Rejected | Cart/checkout reprice on server; coupons validated server-side |
| Inventory checks | Yes | Stock validated on cart add and checkout |
| Simulated payments only | Yes | `simulated_card` / `simulated_cod`; no real card fields stored |
| Admin route protection | Yes | `admin` middleware + API permission checks |
| Ownership checks | Yes | Orders/addresses/reviews scoped to user id |

## Gaps / residual risk

| Item | Severity | Notes |
| --- | --- | --- |
| Rate limiting | Medium | Not implemented on auth/login/register or public write endpoints |
| CSRF | Low–Medium | Cookie sessions without explicit CSRF tokens; same-site defaults help for browser form posts; API clients from other origins remain a concern if CORS were opened |
| Content Security Policy | Low | No strict CSP headers configured yet |
| Audit logging | Low | Admin mutations are not written to a dedicated audit log |
| Account lockout | Low | No failed-login lockout |
| Secrets in docs | Info | Seed credentials documented for local only; must not ship to production unchanged |
| Dependency advisories | High/Critical (transitive) | See below — no blind `audit fix --force` applied |

## npm audit (recorded)

Command: `npm audit` (no `--force`). Count at review time: **49** (1 low, 31 moderate, 14 high, 3 critical).

Notable families (mostly **dev/transitive**, not direct app auth paths):

| Package | Severity | Notes / decision |
| --- | --- | --- |
| `tinypool` (via Vitest) | Critical | Dev test runner only; fixing via `vitest@5` would be a **breaking** upgrade — deferred |
| `zod` `<4.6.6` | High | Memory exhaustion on oversized collections; app uses Zod 3.x with bounded schemas; no clean fix without major bump — accepted with input size limits |
| `node-tar` | High | Transitive tooling; not in request path |
| Others | Mixed | Prefer targeted upgrades after release freeze; do not `npm audit fix --force` |

## Production checklist

1. Set a unique `NUXT_SESSION_PASSWORD` (≥ 32 chars).
2. Change all seed passwords or disable seed users.
3. Serve over HTTPS only.
4. Restrict CORS if any cross-origin admin tooling is added.
5. Add rate limits on `/api/auth/*` and public POST endpoints before public internet exposure.
6. Re-run `npm audit` before public launch and schedule vitest/zod major upgrades deliberately.
