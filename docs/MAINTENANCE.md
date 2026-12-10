# Maintenance

## Add a storefront page

1. Create `app/pages/...vue` with Sumaya section docs.
2. Use services — no raw `$fetch` in templates.
3. Add i18n keys to `en.json` / `ar.json`.
4. SEO: `useSeoMeta` + canonical; mark private pages `noindex`.
5. Run `node scripts/ensure-sumaya-docs.mjs --check`.

## Add an API endpoint

1. Zod schema in `server/validation`.
2. Repository/service methods as needed.
3. Thin handler in `server/handlers` with `parseBody`/`parseQuery` + authz.
4. `server/api/...` route exporting the handler.
5. Client method in `app/services/useXService.ts`.
6. Vitest coverage for validation/authz; Playwright if user-facing.

## Roles / permissions

See `docs/AUTH_AND_PERMISSIONS.md`. Always enforce with `requirePermission` on the handler.

## Extend inventory

- Adjust via `PUT /api/admin/inventory/:variantId/adjust` (writes movement history).
- Keep variant `stock` and `inventory` rows consistent in the service layer.
- Admin UI: `/admin/inventory`.

## Before merging

```bash
npm run test
npm run build
# with preview + env:
npm run test:e2e
node scripts/ensure-sumaya-docs.mjs --check
```

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `Empty password` / session 500 | `NUXT_SESSION_PASSWORD` missing in the process env |
| Admin 403 for admin user | Seed permissions; `requirePermission` key mismatch |
| Product related 404 | Ensure `server/api/products/[slug]/index.get.ts` + `related.get.ts` (no sibling `[slug].get.ts` file) |
| `entities` MODULE_NOT_FOUND in `.output` | Pin `entities@6.0.1`, clean rebuild |
| Playwright headless_shell missing | Config falls back to system Chrome; or install browsers on `A:` |
| C: disk full | Use A: caches; **stop and report** — no risky cleanup |

## Disk policy

Heavy installs (`PLAYWRIGHT_BROWSERS_PATH`, npm cache) stay on **A:**. If space is insufficient, stop and report rather than deleting unknown files.
