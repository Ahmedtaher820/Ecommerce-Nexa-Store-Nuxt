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

1. Create a Turso database and copy the `libsql://…` URL + auth token.
2. Prefer **auto bootstrap**: deploy with Turso env vars; the first request creates schema and seeds if the catalog is empty (`GET /api/health`).
3. Optional manual seed: `npm run db:push:remote` then `npm run db:seed:remote` with Turso vars in `.env`.
4. Import the GitHub repo into Vercel.
5. Set env vars (Production + Preview as needed):

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | `libsql://…` Turso URL (default locally: `file:./data/nexa.db`) |
| `TURSO_AUTH_TOKEN` | Turso token (`DATABASE_AUTH_TOKEN` alias also works) |
| `NUXT_SESSION_PASSWORD` | ≥ 32 chars, unique per environment |
| `NUXT_SESSION_COOKIE_SECURE` | `true` on HTTPS |
| `NUXT_PUBLIC_SITE_URL` | Public HTTPS origin |
| `NUXT_PUBLIC_APP_NAME` | Optional branding |

6. Deploy. Do not commit `.env` or rely on a `data/` directory at runtime on Vercel.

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
