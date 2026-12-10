<script setup lang="ts">
/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
//#endregion
</script>

<template>
  <div class="flex min-h-screen bg-admin-panel text-cream">
    <aside class="hidden w-64 shrink-0 bg-admin-sidebar p-6 md:block">
      <p class="font-display text-2xl">Nexa</p>
      <p class="mt-1 text-xs uppercase tracking-widest text-tan">Admin</p>
      <nav class="mt-8 space-y-3 text-sm">
        <NuxtLink to="/admin" class="block hover:text-tan">{{ t('admin.dashboard') }}</NuxtLink>
        <NuxtLink to="/admin/products" class="block hover:text-tan">{{ t('admin.products') }}</NuxtLink>
        <NuxtLink to="/admin/orders" class="block hover:text-tan">{{ t('admin.orders') }}</NuxtLink>
        <NuxtLink to="/" class="block text-cream/60 hover:text-tan">{{ t('admin.backToStore') }}</NuxtLink>
      </nav>
    </aside>
    <main class="flex-1 p-6">
      <slot />
    </main>
  </div>
</template>
