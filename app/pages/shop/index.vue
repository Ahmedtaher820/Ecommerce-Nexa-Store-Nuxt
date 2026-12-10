<script setup lang="ts">
/**
 * @description Product listing with URL-synced filters, pagination, skeletons, empty state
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
const { page, totalPages, setMeta, setPage } = usePagination()
const loading = ref(true)
const products = ref<ProductCardData[]>([])
const categories = ref<CategoryData[]>([])
const total = ref(0)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Load products for the current filter/page state
 * @returns {Promise<void>}
 */
async function load(): Promise<void> {
  loading.value = true
  try {
    const res = await productService.list({
      page: page.value,
      pageSize: 9,
      q: filters.q || undefined,
      categoryId: filters.categoryId || undefined,
      sort: filters.sort || undefined,
      minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
      maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined
    })
    products.value = res.data || []
    const meta = res.meta as PaginationMeta | undefined
    if (meta) {
      setMeta(meta)
      total.value = meta.total
    }
  } finally {
    loading.value = false
  }
}

/**
 * @description Apply filters to the URL and reload
 * @returns {Promise<void>}
 */
async function applyFilters(): Promise<void> {
  setPage(1)
  await navigateTo(
    localePath({
      path: '/shop',
      query: { ...toQuery(), page: String(page.value) }
    })
  )
  await load()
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
  setPage(next)
  await navigateTo(
    localePath({
      path: '/shop',
      query: { ...route.query, page: String(page.value) }
    })
  )
  await load()
}
//#endregion

/***************************************
 **** Section Lifecycle Hooks  *********
 **************************************/
//#region Lifecycle Hooks
onMounted(async () => {
  fromQuery(route.query as Record<string, unknown>)
  if (route.query.page) setPage(Number(route.query.page))
  const cats = await productService.categories()
  categories.value = cats.data || []
  await load()
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="heading-display text-4xl md:text-5xl">{{ t('shop.title') }}</h1>
        <p v-if="!loading" class="mt-2 text-sm text-charcoal/60">{{ total }} products</p>
      </div>
      <button
        v-if="activeCount"
        type="button"
        class="text-sm underline"
        @click="clearFilters"
      >
        Clear filters ({{ activeCount }})
      </button>
    </div>
    <div class="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
      <ProductFilters
        :model-value="filters"
        :categories="categories"
        @update:model-value="Object.assign(filters, $event)"
        @apply="applyFilters"
      />
      <div>
        <div v-if="loading" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AppSkeleton v-for="n in 6" :key="n" class-name="aspect-[4/5]" />
        </div>
        <AppEmptyState
          v-else-if="!products.length"
          :title="t('shop.empty')"
          :description="t('shop.emptyHint')"
        >
          <AppButton @click="clearFilters">Clear filters</AppButton>
        </AppEmptyState>
        <div v-else>
          <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>
          <div v-if="totalPages > 1" class="mt-10">
            <AppPagination :page="page" :total-pages="totalPages" @change="onPage" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
