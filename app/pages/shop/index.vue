<script setup lang="ts">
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
const loading = ref(true)
const products = ref<ProductCardData[]>([])
const categories = ref<CategoryData[]>([])
const meta = ref<PaginationMeta | null>(null)
const filters = reactive({
  q: String(route.query.q || ''),
  categoryId: String(route.query.categoryId || ''),
  sort: String(route.query.sort || 'newest'),
  minPrice: String(route.query.minPrice || ''),
  maxPrice: String(route.query.maxPrice || '')
})
const page = ref(Number(route.query.page || 1))
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
async function load() {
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
    meta.value = (res.meta as PaginationMeta) || null
  } finally {
    loading.value = false
  }
}

async function applyFilters() {
  page.value = 1
  await navigateTo(
    localePath({
      path: '/shop',
      query: {
        q: filters.q || undefined,
        categoryId: filters.categoryId || undefined,
        sort: filters.sort || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        page: page.value
      }
    })
  )
  await load()
}

async function onPage(next: number) {
  page.value = next
  await navigateTo(
    localePath({
      path: '/shop',
      query: { ...route.query, page: next }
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
  const cats = await productService.categories()
  categories.value = cats.data || []
  await load()
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl md:text-5xl">{{ t('shop.title') }}</h1>
    <div class="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
      <ProductFilters v-model="filters" :categories="categories" @apply="applyFilters" />
      <div>
        <div v-if="loading" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AppSkeleton v-for="n in 6" :key="n" class-name="aspect-[4/5]" />
        </div>
        <AppEmptyState
          v-else-if="!products.length"
          :title="t('shop.empty')"
          :description="t('shop.emptyHint')"
        />
        <div v-else>
          <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>
          <div v-if="meta && meta.totalPages > 1" class="mt-10">
            <AppPagination :page="meta.page" :total-pages="meta.totalPages" @change="onPage" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
