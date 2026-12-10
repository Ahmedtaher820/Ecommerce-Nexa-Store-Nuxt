<script setup lang="ts">
/**
 * @description app/layouts/admin.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const links = computed(() => [
  { to: '/admin', label: t('admin.dashboard') },
  { to: '/admin/products', label: t('admin.products') },
  { to: '/admin/categories', label: t('admin.categories') },
  { to: '/admin/inventory', label: t('admin.inventory') },
  { to: '/admin/orders', label: t('admin.orders') },
  { to: '/admin/customers', label: t('admin.customers') },
  { to: '/admin/reviews', label: t('admin.reviews') },
  { to: '/admin/comments', label: t('admin.comments') },
  { to: '/admin/discounts', label: t('admin.discounts') }
])
//#endregion
</script>

<template>
  <div class="flex min-h-screen bg-admin-panel text-cream">
    <aside class="hidden w-64 shrink-0 border-e border-admin-border bg-admin-sidebar p-6 md:block">
      <p class="font-display text-2xl">Nexa</p>
      <p class="mt-1 text-xs uppercase tracking-widest text-tan">Admin</p>
      <nav class="mt-8 space-y-3 text-sm">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="localePath(link.to)"
          class="block text-cream/80 hover:text-tan"
          active-class="text-tan"
        >
          {{ link.label }}
        </NuxtLink>
        <NuxtLink :to="localePath('/')" class="mt-8 block text-cream/50 hover:text-tan">
          {{ t('admin.backToStore') }}
        </NuxtLink>
      </nav>
    </aside>
    <main class="flex-1 overflow-x-auto p-6">
      <slot />
    </main>
  </div>
</template>
