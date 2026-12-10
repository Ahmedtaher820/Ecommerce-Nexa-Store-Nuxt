# Component guidelines

## Documentation (mandatory)

Every component, page, store, composable, service, and server handler/service uses Sumaya369-style section banners:

- File/module `@description`
- `#region` sections: Props, Emits, Variables, Computed, Functions, Lifecycle, Meta
- Functions documented with `@description`, `@param`, `@returns`
- Keep docs in sync when behavior changes; `scripts/ensure-sumaya-docs.mjs --check` enforces coverage

See `docs/SUMAYA_ENGINEERING_GUIDE.md`.

## UI rules

- Prefer shared primitives: `AppButton`, `AppInput`, `AppSelect`, `AppDialog`, `AppDrawer`, `AppEmptyState`, `AppSkeleton`, `AppPagination`, `AppBadge`, `AppRating`.
- No business logic in presentational components — call services/composables/stores from pages or thin containers.
- Tokens: CSS variables + Tailwind (`cream`, `sand`, `charcoal`, `tan`). Avoid one-off hex in templates.
- Motion: purposeful CSS / `@vueuse/motion` helpers; always respect `prefers-reduced-motion` (`useReducedMotion`).
- Cards: use only when they aid interaction (product card, cart line, admin table row actions) — not decorative wrappers in heroes.
- Forms: labeled inputs (`AppInput` / `AppSelect`), visible errors, disabled+loading states on submit.

## Naming

- Components: `PascalCase.vue` under `app/components/{domain|shared|layout|product|cart|admin}/`
- Composables: `useX.ts`
- Client services: `useXService.ts` (auto-imported from `app/services`)
- Pinia: setup stores in `app/stores`

## Accessibility checklist (per interactive surface)

- Keyboard focus visible (`focus-visible` styles on buttons/inputs)
- Dialogs/drawers: title + close control
- Images: meaningful `alt` (product name) or empty alt for decorative hero layers
- Do not rely on color alone for status (pair with text)

## i18n

- No hardcoded user-facing strings in templates — use `t('...')`
- Localized product fields via `useLocalized().text(entity, 'name' | 'description' | ...)`
