# Testing guide

## Unit + API (Vitest)

```bash
npm run test
```

- `tests/unit/**` — utils, validation, stores, authz, Sumaya docs enforcement, seed volume
- `tests/api/**` — service-level flows against ephemeral SQLite files under `data/`

Interpret failures from the Vitest reporter; API suites create/delete their own DB files.

## Playwright E2E

Requires a running app (prefer **production** preview):

```bash
npm run build
# load .env so NUXT_SESSION_PASSWORD is set
node .output/server/index.mjs   # e.g. PORT=3001
set PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001
npm run test:e2e
```

Suites:

| File | Coverage |
| --- | --- |
| `tests/e2e/workflows.spec.ts` | 16 spec-v2 workflows |
| `tests/e2e/auth-rbac.spec.ts` | login fail, protected routes, 401/403, admin UI |
| `tests/e2e/inventory-api.spec.ts` | inventory authn/authz/validation |
| `tests/e2e/seo-a11y.spec.ts` / `seo-checks.spec.ts` | robots, sitemap, canonical, hreflang, noindex |
| `tests/e2e/axe-a11y.spec.ts` | axe-core on key pages |

Config: `playwright.config.ts` (system Chrome/Edge when bundled Chromium headless_shell is missing). Failures store screenshots under `test-results/`.

### Disk note

Prefer `PLAYWRIGHT_BROWSERS_PATH` on `A:`. Firefox/WebKit installs are skipped when disk is tight — document in the QA report.

## Accessibility

- Automated: `@axe-core/playwright` (critical impact fails the test).
- Manual: keyboard tab order, focus visibility, reduced motion (`prefers-reduced-motion`).

## SEO verification

```bash
curl http://127.0.0.1:3001/robots.txt
curl http://127.0.0.1:3001/sitemap.xml
# plus Playwright seo-checks
```

## Security checks

```bash
npm audit --json > docs/qa-evidence/npm-audit.json
```

Review highs/criticals; do not run `npm audit fix --force` blindly. Smoke authz via Playwright inventory/auth suites.

## Performance

Run Lighthouse (or Chrome DevTools) against the **production** build only. Record scores and CWV in `docs/FINAL_QA_REPORT.md`. Never invent numbers.

## Screenshots / evidence

```bash
set SMOKE_BASE=http://127.0.0.1:3001
node scripts/capture-qa-evidence.mjs
```

Output: `docs/qa-evidence/{desktop,mobile,rtl}` + `INDEX.md`.
