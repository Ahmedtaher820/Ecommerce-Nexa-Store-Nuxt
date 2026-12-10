# Deployment

## Prerequisites

- Node.js 20+ (CI/dev used 22.x)
- SQLite file writable path (or migrate to hosted libsql/Postgres later)
- Environment variables from `.env.example`

## Build & start

```bash
npm ci
cp .env.example .env   # set real secrets
npm run db:migrate     # drizzle-kit push
npm run db:seed        # local/demo only — disable or change passwords in prod
npm run build
node .output/server/index.mjs
```

Nuxt/Nitro listens on `HOST`/`PORT` (default 3000). Put TLS termination in front (nginx, Caddy, cloud load balancer).

## Environment

| Variable | Scope | Notes |
| --- | --- | --- |
| `NUXT_SESSION_PASSWORD` | Server | ≥ 32 chars, unique per environment |
| `DATABASE_URL` | Server | e.g. `file:./data/nexa.db` |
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

Keep previous `.output` artifact + DB backup. Restore artifact, point process manager at it, restore DB file if schema changed incompatibly.

## Hosting notes

Single-node SQLite is fine for portfolio/demo. For multi-instance production, move DB to a networked engine and shared object storage for uploads before horizontal scale.
