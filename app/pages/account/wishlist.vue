<script setup lang="ts">
/**
 * @description app/pages/account/wishlist.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ProductCardData } from '~/interfaces/product'
definePageMeta({ middleware: ['auth'] })
const { t } = useI18n()
const accountService = useAccountService()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const res = await accountService.wishlist()
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

async function remove(id: string) {
  await accountService.removeWishlist(id)
  await load()
}

onMounted(load)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('account.wishlist') }}</h1>
    <div v-if="loading" class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <AppSkeleton v-for="n in 4" :key="n" class-name="aspect-[4/5]" />
    </div>
    <AppEmptyState v-else-if="!items.length" class="mt-8" :title="t('account.noWishlist')" />
    <div v-else class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="item in items" :key="String(item.id)">
        <ProductCard v-if="item.product" :product="item.product as unknown as ProductCardData" />
        <button type="button" class="mt-2 text-xs underline" @click="remove(String(item.id))">{{ t('cart.remove') }}</button>
      </div>
    </div>
  </section>
</template>
