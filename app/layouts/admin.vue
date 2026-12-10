<script setup lang="ts">
/**
 * @description Admin shell with desktop sidebar and mobile drawer navigation
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

const { t } = useI18n()
const localePath = useLocalePath()
const mobileOpen = ref(false)

const links = computed(() => [
  { to: '/admin', label: t('admin.dashboard'), icon: 'dashboard' as const },
  { to: '/admin/products', label: t('admin.products'), icon: 'package' as const },
  { to: '/admin/categories', label: t('admin.categories'), icon: 'folder' as const },
  { to: '/admin/inventory', label: t('admin.inventory'), icon: 'clipboard' as const },
  { to: '/admin/orders', label: t('admin.orders'), icon: 'clipboard' as const },
  { to: '/admin/customers', label: t('admin.customers'), icon: 'users' as const },
  { to: '/admin/reviews', label: t('admin.reviews'), icon: 'star' as const },
  { to: '/admin/reports', label: t('admin.reports') || 'Reports', icon: 'chart' as const },
  { to: '/admin/comments', label: t('admin.comments'), icon: 'message' as const },
  { to: '/admin/discounts', label: t('admin.discounts'), icon: 'tag' as const }
])

/**
 * @description Navigate from the mobile admin drawer
 * @param {string} to
 * @returns {Promise<void>}
 */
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
      <nav class="mt-8 space-y-1 text-sm">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="localePath(link.to)"
          class="flex items-center gap-3 rounded-sm px-2 py-2.5 text-cream/80 transition hover:bg-white/5 hover:text-tan"
          active-class="!text-tan bg-white/5"
        >
          <AppIcon :name="link.icon" :size="18" />
          <span>{{ link.label }}</span>
        </NuxtLink>
        <NuxtLink
          :to="localePath('/')"
          class="mt-8 flex items-center gap-3 px-2 py-2.5 text-cream/50 transition hover:text-tan"
        >
          <AppIcon name="logout" :size="18" />
          <span>{{ t('admin.backToStore') }}</span>
        </NuxtLink>
      </nav>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex items-center justify-between border-b border-admin-border px-4 py-3 md:hidden">
        <p class="font-display text-xl">Nexa Admin</p>
        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-admin-border text-tan transition hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
          :aria-label="t('nav.menu')"
          @click="mobileOpen = true"
        >
          <AppIcon name="menu" :size="20" />
        </button>
      </header>
      <main class="flex-1 overflow-x-auto p-4 md:p-6">
        <slot />
      </main>
    </div>

    <AppDrawer v-model="mobileOpen" :title="'Admin'" side="start">
      <nav class="space-y-1 text-sm text-charcoal">
        <button
          v-for="link in links"
          :key="link.to"
          type="button"
          class="flex w-full items-center gap-3 rounded-sm px-2 py-2.5 text-start transition hover:bg-sand-100"
          @click="go(link.to)"
        >
          <AppIcon :name="link.icon" :size="18" />
          <span>{{ link.label }}</span>
        </button>
        <button
          type="button"
          class="mt-6 flex w-full items-center gap-3 px-2 py-2.5 text-start text-charcoal/60"
          @click="go('/')"
        >
          <AppIcon name="logout" :size="18" />
          <span>{{ t('admin.backToStore') }}</span>
        </button>
      </nav>
    </AppDrawer>
  </div>
</template>
