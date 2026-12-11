# Deployment

## Prerequisites

- Node.js 20+ (CI/dev used 22.x)
- Local SQLite file **or** hosted Turso/libsql (`DATABASE_URL` + `TURSO_AUTH_TOKEN`)
- Environment variables from `.env.example`

## Build & start (single node / local prod)

```bash
npm ci
cp .env.example .env   # set real secrets
npm run db:migrate     # drizzle-kit push
npm run db:seed        # local/demo only — disable or change passwords in prod
npm run build
node .output/server/index.mjs
```

Nuxt/Nitro listens on `HOST`/`PORT` (default 3000). Put TLS termination in front (nginx, Caddy, cloud load balancer).

## Deploy on Vercel

Nuxt auto-detects the Vercel Nitro preset. File SQLite (`file:./data/nexa.db`) **will not persist** on serverless — use Turso.

1. Create a Turso database (prefer **AWS eu-central-1** / Frankfurt) and copy the `libsql://…` URL + auth token.
2. Import the GitHub repo into Vercel. Functions are pinned to **`fra1`** via `vercel.json` (near Turso EU).
3. Set env vars (Production + Preview as needed):

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | `libsql://…` Turso URL (default locally: `file:./data/nexa.db`) |
| `TURSO_AUTH_TOKEN` | Turso token (`DATABASE_AUTH_TOKEN` alias also works) |
| `NUXT_SESSION_PASSWORD` | ≥ 32 chars, unique per environment |
| `NUXT_SESSION_COOKIE_SECURE` | `true` on HTTPS |
| `NUXT_PUBLIC_SITE_URL` | Public HTTPS origin |
| `NUXT_PUBLIC_APP_NAME` | Optional branding |
| `SETUP_SECRET` | Optional; guards `POST /api/setup/seed` (else uses `NUXT_SESSION_PASSWORD`) |

4. Deploy. Schema is applied on cold start; an empty catalog seeds **in the background** (requests are never blocked waiting for seed).
5. **Required once** for a fresh or partial Turso DB (serverless seed can stall mid-way):

```bash
# .env must contain DATABASE_URL + TURSO_AUTH_TOKEN for the same DB as Vercel
# Wipes that remote DB, pushes schema, seeds 64 products
npm run db:seed:remote
```

Optional after deploy (may still hit Vercel plan time limits):

```bash
curl -X POST "https://YOUR-APP.vercel.app/api/setup/seed" -H "x-setup-secret: YOUR_SETUP_SECRET_OR_SESSION_PASSWORD"
```

6. Verify: `GET /api/health` → `{ data: { ok: true, products: 64, seed: "complete" } }`.
7. Do not commit `.env` or rely on a `data/` directory at runtime on Vercel.

Connection logic lives in `server/database/connection.ts` (used by `client.ts`, Drizzle config, seed/migrate/reset).

## Environment

| Variable | Scope | Notes |
| --- | --- | --- |
| `NUXT_SESSION_PASSWORD` | Server | ≥ 32 chars, unique per environment |
| `NUXT_SESSION_COOKIE_SECURE` | Server | `true` behind HTTPS |
| `DATABASE_URL` | Server | `file:./data/nexa.db` or `libsql://…` |
| `TURSO_AUTH_TOKEN` | Server | Required for remote libsql/Turso |
| `NUXT_PUBLIC_APP_NAME` | Public | Branding |
| `NUXT_PUBLIC_SITE_URL` | Public | Canonical/OG/sitemap base — must be the public HTTPS origin |

Never put secrets in `runtimeConfig.public`.

## Production verification

1. `GET /` returns 200 with SSR content.
2. `GET /robots.txt` and `/sitemap.xml` OK.
3. Unauthenticated `GET /api/admin/stats/overview` → 401.
4. Customer session → admin APIs → 403.
5. Admin login → dashboard 200.
6. Checkout uses simulated payment only.

## Rollback

Keep previous `.output` artifact + DB backup (or Turso restore). Restore artifact, point process manager at it, restore DB if schema changed incompatibly.

## Hosting notes

Local file SQLite is fine for portfolio/demo on a single node. Vercel (and any multi-instance host) must use networked libsql/Turso (or another remote engine) before horizontal scale.
