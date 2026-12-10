<script setup lang="ts">
/**
 * @description Search results page powered by product list API `q` filter
 * @returns {void}
 */
import type { ProductCardData } from '~/interfaces/product'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const productService = useProductService()
const q = ref(String(route.query.q || ''))
const loading = ref(false)
const products = ref<ProductCardData[]>([])
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Run search against the products API
 * @returns {Promise<void>}
 */
async function search(): Promise<void> {
  loading.value = true
  try {
    await navigateTo(localePath({ path: '/search', query: { q: q.value || undefined } }))
    const res = await productService.list({ q: q.value || undefined, pageSize: 24 })
    products.value = res.data || []
  } finally {
    loading.value = false
  }
}
//#endregion

/***************************************
 **** Section Lifecycle Hooks  *********
 **************************************/
//#region Lifecycle Hooks
onMounted(async () => {
  if (q.value) await search()
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('nav.search') }}</h1>
    <form class="mt-6 flex max-w-xl gap-3" @submit.prevent="search">
      <AppInput v-model="q" :placeholder="t('shop.searchPlaceholder')" class="flex-1" />
      <AppButton type="submit">{{ t('nav.search') }}</AppButton>
    </form>
    <div v-if="loading" class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <AppSkeleton v-for="n in 4" :key="n" class-name="aspect-[4/5]" />
    </div>
    <AppEmptyState
      v-else-if="q && !products.length"
      class="mt-8"
      :title="t('shop.empty')"
      :description="t('shop.emptyHint')"
    />
    <div v-else class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <ProductCard v-for="product in products" :key="product.id" :product="product" />
    </div>
  </section>
</template>
