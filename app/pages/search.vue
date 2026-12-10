<script setup lang="ts">
/**
 * @description Search results with SSR initial fetch and recent searches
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
const { items: recent, add, clear } = useRecentSearches()
const q = ref(String(route.query.q || ''))
//#endregion

/***************************************
 **** Section Async Data Declaration ***
 **************************************/
//#region Async Data
const { data: productsRes, pending } = await useAsyncData(
  () => `search-${String(route.query.q || '')}`,
  async () => {
    const query = String(route.query.q || '').trim()
    if (!query) return { data: [] as ProductCardData[] }
    return productService.list({ q: query, pageSize: 24 })
  },
  { watch: [() => route.query.q] }
)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const products = computed(() => (productsRes.value?.data || []) as ProductCardData[])
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Navigate to search results for the current query
 * @returns {Promise<void>}
 */
async function search(): Promise<void> {
  const value = q.value.trim()
  if (value) add(value)
  await navigateTo(localePath({ path: '/search', query: { q: value || undefined } }))
}

/**
 * @description Re-run a recent search term
 * @param {string} term
 * @returns {Promise<void>}
 */
async function runRecent(term: string): Promise<void> {
  q.value = term
  await search()
}
//#endregion

watch(
  () => route.query.q,
  (value) => {
    q.value = String(value || '')
  }
)

const config = useRuntimeConfig()
const siteUrl = computed(() => String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, ''))
const searchPath = computed(() => localePath('/search'))
useSeoMeta({
  title: () => `${t('nav.search')} | Nexa Store`,
  description: () => t('footer.tagline'),
  ogTitle: () => t('nav.search'),
  ogUrl: () => `${siteUrl.value}${searchPath.value}`,
  robots: () => (q.value ? 'noindex,follow' : 'index,follow')
})
useHead(() => ({
  link: [{ rel: 'canonical', href: `${siteUrl.value}${searchPath.value}` }]
}))
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('nav.search') }}</h1>
    <form class="mt-6 flex max-w-xl gap-3" @submit.prevent="search">
      <AppInput v-model="q" :placeholder="t('shop.searchPlaceholder')" class="flex-1" />
      <AppButton type="submit">{{ t('nav.search') }}</AppButton>
    </form>

    <div v-if="recent.length" class="mt-4 flex flex-wrap items-center gap-2 text-sm">
      <span class="text-charcoal/50">Recent:</span>
      <button
        v-for="term in recent"
        :key="term"
        type="button"
        class="rounded-sm border border-sand-200 px-2 py-1 hover:border-tan"
        @click="runRecent(term)"
      >
        {{ term }}
      </button>
      <button type="button" class="underline" @click="clear">Clear</button>
    </div>

    <div v-if="pending" class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
