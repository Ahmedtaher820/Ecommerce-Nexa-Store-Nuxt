# Nexa Store

Portfolio-quality Nuxt 3 e-commerce foundation (milestones 4–7): strict TypeScript, Tailwind design tokens, Pinia setup stores, bilingual EN/AR with RTL, Drizzle + SQLite backend layers, and secure session auth with customer/admin authorization.

## Stack

- Nuxt 3, Vue 3, TypeScript, Pinia (setup stores)
- Tailwind CSS (cream / charcoal / tan palette)
- `@nuxtjs/i18n` (`en` default, `/ar` prefix, `dir` switching)
- `server/api` → handlers → services → repositories
- Drizzle ORM + SQLite via `@libsql/client` (no native build toolchain required)
- Zod validation, `nuxt-auth-utils` httpOnly sessions, bcrypt password hashes
- Vitest for backend unit tests

## Quick start

```bash
npm install
npm run db:seed
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

### Seed credentials (local only)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@nexa.local` | `Admin123!` |
| Customer | `customer@nexa.local` | `Customer123!` |

Copy `.env.example` to `.env` and set a long `NUXT_SESSION_PASSWORD` (≥ 32 chars). A local `.env` is gitignored.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Nuxt |
| `npm run db:seed` | Reset SQLite DB, push schema, seed bilingual catalog + users |
| `npm run test` | Vitest unit tests |
| `npm run typecheck` | `nuxt typecheck` |
| `npm run lint` | ESLint |

## Architecture notes

Client mirrors Sumaya369 conventions (`app/components`, `composables`, `services`, `stores`, `interfaces`, section-banner documentation). Server adds a clean repository layer Sumaya did not have. See Project store docs for the full architecture proposal and Sumaya audit.
