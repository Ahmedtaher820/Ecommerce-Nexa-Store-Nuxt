<script setup lang="ts">
/**
 * @description Product listing with SSR initial fetch, URL-synced filters, mobile filter drawer
 * @returns {void}
 */
import type { CategoryData, ProductCardData } from '~/interfaces/product'
import type { PaginationMeta } from '~/interfaces/api'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const productService = useProductService()
const { filters, toQuery, fromQuery, clear, activeCount } = useFilters()
const mobileFiltersOpen = ref(false)

fromQuery(route.query as Record<string, unknown>)

/**
 * @description Build list params from the current route query
 * @returns {Parameters<ReturnType<typeof useProductService>['list']>[0]}
 */
function listParamsFromRoute() {
  const q = route.query
  return {
    page: Number(q.page || 1),
    pageSize: 9,
    q: q.q ? String(q.q) : undefined,
    categoryId: q.categoryId ? String(q.categoryId) : undefined,
    sort: q.sort ? String(q.sort) : undefined,
    minPrice: q.minPrice ? Number(q.minPrice) : undefined,
    maxPrice: q.maxPrice ? Number(q.maxPrice) : undefined,
    minRating: q.minRating ? Number(q.minRating) : undefined,
    brand: q.brand ? String(q.brand) : undefined,
    availability: q.availability ? String(q.availability) : undefined
  }
}

/**
 * @description Navigate to shop with an explicit query map (locale-aware, preserves query)
 * @param {Record<string, string | undefined>} query
 * @returns {Promise<void>}
 */
async function navigateShop(query: Record<string, string | undefined>): Promise<void> {
  const clean: Record<string, string> = {}
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') clean[key] = value
  }
  // localePath(string) + separate query — object form can drop query in some i18n versions
  await navigateTo({ path: localePath('/shop'), query: clean })
}
//#endregion

/***************************************
 **** Section Async Data Declaration ***
 **************************************/
//#region Async Data
const { data: categoriesRes } = await useAsyncData('shop-categories', () =>
  productService.categories()
)

const { data: brandsRes } = await useAsyncData('shop-brands', () =>
  $fetch<{ data: Array<{ brandEn: string; brandAr: string }> }>('/api/products/brands')
)

const { data: productsRes, pending } = await useAsyncData(
  () => `shop-products-${JSON.stringify(route.query)}`,
  () => productService.list(listParamsFromRoute()),
  { watch: [() => route.query] }
)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const { locale } = useI18n()
const categories = computed(() => (categoriesRes.value?.data || []) as CategoryData[])
const brands = computed(() => {
  const rows = brandsRes.value?.data || []
  return rows.map((row) => ({
    value: row.brandEn,
    label: locale.value === 'ar' && row.brandAr ? row.brandAr : row.brandEn
  }))
})
const products = computed(() => (productsRes.value?.data || []) as ProductCardData[])
const meta = computed(() => (productsRes.value?.meta || null) as PaginationMeta | null)
const total = computed(() => meta.value?.total || 0)
const page = computed(() => meta.value?.page || Number(route.query.page || 1))
const totalPages = computed(() => meta.value?.totalPages || 1)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Apply filters to the URL (SSR/watch reload via useAsyncData)
 * @returns {Promise<void>}
 */
async function applyFilters(): Promise<void> {
  mobileFiltersOpen.value = false
  await navigateShop({ ...toQuery(), page: '1' })
}

/**
 * @description Clear filters and reload listing
 * @returns {Promise<void>}
 */
async function clearFilters(): Promise<void> {
  clear()
  await applyFilters()
}

/**
 * @description Change page and sync URL
 * @param {number} next
 * @returns {Promise<void>}
 */
async function onPage(next: number): Promise<void> {
  await navigateShop({
    ...(route.query as Record<string, string>),
    page: String(next)
  })
}
//#endregion

watch(
  () => route.query,
  () => {
    fromQuery(route.query as Record<string, unknown>)
  }
)

const config = useRuntimeConfig()
const siteUrl = computed(() => String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, ''))
const shopPath = computed(() => localePath('/shop'))
useSeoMeta({
  title: () => `${t('shop.title')} | Nexa Store`,
  description: () => t('footer.tagline'),
  ogTitle: () => t('shop.title'),
  ogDescription: () => t('footer.tagline'),
  ogUrl: () => `${siteUrl.value}${shopPath.value}`,
  twitterCard: 'summary_large_image'
})
useHead(() => ({
  link: [{ rel: 'canonical', href: `${siteUrl.value}${shopPath.value}` }]
}))
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="heading-display text-4xl md:text-5xl">{{ t('shop.title') }}</h1>
        <p class="mt-2 text-sm text-charcoal/60" data-testid="shop-result-count">{{ total }} products</p>
      </div>
      <div class="flex items-center gap-3">
        <button
          v-if="activeCount"
          type="button"
          class="text-sm underline"
          data-testid="clear-filters"
          @click="clearFilters"
        >
          Clear filters ({{ activeCount }})
        </button>
        <AppButton
          class="lg:hidden"
          variant="secondary"
          size="sm"
          data-testid="open-mobile-filters"
          @click="mobileFiltersOpen = true"
        >
          {{ t('shop.applyFilters') }}
        </AppButton>
      </div>
    </div>

    <div class="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
      <div class="hidden lg:block">
        <ProductFilters
          :model-value="filters"
          :categories="categories"
          :brands="brands"
          @update:model-value="Object.assign(filters, $event)"
          @apply="applyFilters"
        />
      </div>
      <div>
        <div v-if="pending" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AppSkeleton v-for="n in 6" :key="n" class-name="aspect-[4/5]" />
        </div>
        <AppEmptyState
          v-else-if="!products.length"
          :title="t('shop.empty')"
          :description="t('shop.emptyHint')"
        >
          <AppButton data-testid="empty-clear-filters" @click="clearFilters">Clear filters</AppButton>
        </AppEmptyState>
        <div v-else>
          <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" data-testid="shop-product-grid">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>
          <div v-if="totalPages > 1" class="mt-10">
            <AppPagination :page="page" :total-pages="totalPages" @change="onPage" />
          </div>
        </div>
      </div>
    </div>

    <AppDrawer v-model="mobileFiltersOpen" :title="t('shop.applyFilters')" side="start">
      <ProductFilters
        :model-value="filters"
        :categories="categories"
        :brands="brands"
        @update:model-value="Object.assign(filters, $event)"
        @apply="applyFilters"
      />
    </AppDrawer>
  </section>
</template>
