# Sumaya Engineering Guide (for Nexa)

Concise conventions distilled from the Sumaya369 audit. Follow these patterns for consistency — do not copy Sumaya code.

## Layers

1. **Pages / layouts** — routing, `definePageMeta`, compose feature UI.
2. **Components** — feature folders (`product/`, `cart/`, `admin/`) + `shared/`.
3. **Composables** — reusable logic (`useLocalized`, actions/adapters when needed).
4. **Services** — thin HTTP wrappers around `useApi().API` (`useXService` default export).
5. **Stores** — Pinia **setup stores** for client/global state only (auth, cart UI state).
6. **Interfaces / enums** — shared contracts under `app/interfaces` and `app/enums`.
7. **Server** — `api` → handlers → services → repositories → Drizzle schema.

## Documentation style (required)

Every component, page, store, composable, service, and server handler/service uses Sumaya section banners + JSDoc:

```ts
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
/**
 * @description Short purpose
 * @param {Type} name
 * @returns {Type}
 */
```

Typical regions: Imports, Props, Emits, Variables, Computed, Watchers, Lifecycle, Functions / Actions.

## Naming

- Services: `useAuthService.ts` exporting `useAuthService()`.
- Stores: `AuthStore.ts` → `useAuthStore` with `getX` getters and `setX` / `resetXData` actions.
- Props interfaces: `*Props` in `interfaces/`.
- No `any`. Prefer explicit types and Zod-validated server inputs.

## UI / i18n

- Tailwind with **logical** properties (`ms`, `me`, `ps`, `pe`, `start`, `end`) for RTL.
- All user-facing strings via `@nuxtjs/i18n` EN + AR.
- Design tokens: cream / charcoal / tan (bronze) via CSS variables + Tailwind theme.

## Do / Don't

- Do keep handlers thin; business rules in services.
- Do validate on the server; never trust client prices/stock/permissions.
- Don't put HTTP calls in components — use services.
- Don't put all server data in Pinia — use Nuxt data fetching for server state.
