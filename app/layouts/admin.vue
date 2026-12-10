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

/**
 * @description Admin shell with desktop sidebar and mobile drawer navigation
 * @returns {void}
 */
const { t } = useI18n()
const localePath = useLocalePath()
const mobileOpen = ref(false)

const links = computed(() => [
  { to: '/admin', label: t('admin.dashboard') },
  { to: '/admin/products', label: t('admin.products') },
  { to: '/admin/categories', label: t('admin.categories') },
  { to: '/admin/inventory', label: t('admin.inventory') },
  { to: '/admin/orders', label: t('admin.orders') },
  { to: '/admin/customers', label: t('admin.customers') },
  { to: '/admin/reviews', label: t('admin.reviews') },
  { to: '/admin/reports', label: t('admin.reports') || 'Reports' },
  { to: '/admin/comments', label: t('admin.comments') },
  { to: '/admin/discounts', label: t('admin.discounts') }
])

function go(to: string) {
  mobileOpen.value = false
  return navigateTo(localePath(to))
}

useSeoMeta({
  robots: 'noindex, nofollow'
})
useHead({
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
})
</script>

<template>
  <div class="flex min-h-screen bg-admin-panel text-cream">
    <aside class="hidden w-64 shrink-0 border-e border-admin-border bg-admin-sidebar p-6 md:block">
      <p class="font-display text-2xl transition-opacity duration-300">Nexa</p>
      <p class="mt-1 text-xs uppercase tracking-widest text-tan">Admin</p>
      <nav class="mt-8 space-y-3 text-sm">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="localePath(link.to)"
          class="block text-cream/80 transition hover:text-tan"
          active-class="text-tan"
        >
          {{ link.label }}
        </NuxtLink>
        <NuxtLink :to="localePath('/')" class="mt-8 block text-cream/50 transition hover:text-tan">
          {{ t('admin.backToStore') }}
        </NuxtLink>
      </nav>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex items-center justify-between border-b border-admin-border px-4 py-3 md:hidden">
        <p class="font-display text-xl">Nexa Admin</p>
        <button
          type="button"
          class="border border-admin-border px-3 py-1.5 text-xs uppercase tracking-widest text-tan"
          @click="mobileOpen = true"
        >
          Menu
        </button>
      </header>
      <main class="flex-1 overflow-x-auto p-4 md:p-6">
        <slot />
      </main>
    </div>

    <AppDrawer v-model="mobileOpen" :title="'Admin'" side="start">
      <nav class="space-y-3 text-sm text-charcoal">
        <button
          v-for="link in links"
          :key="link.to"
          type="button"
          class="block w-full text-start"
          @click="go(link.to)"
        >
          {{ link.label }}
        </button>
        <button type="button" class="mt-6 block w-full text-start text-charcoal/60" @click="go('/')">
          {{ t('admin.backToStore') }}
        </button>
      </nav>
    </AppDrawer>
  </div>
</template>
