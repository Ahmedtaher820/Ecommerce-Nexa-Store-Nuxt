<script setup lang="ts">
/**
 * @description Debounced search input with product/category suggestions and recent searches
 * @returns {void}
 */
import type { CategoryData, ProductCardData } from '~/interfaces/product'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const { text } = useLocalized()
const productService = useProductService()
const { items: recent, add } = useRecentSearches()
const q = ref('')
const open = ref(false)
const loading = ref(false)
const products = ref<ProductCardData[]>([])
const categories = ref<CategoryData[]>([])
let timer: ReturnType<typeof setTimeout> | null = null
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Debounced suggest fetch
 * @returns {void}
 */
function onInput(): void {
  open.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(async () => {
    const value = q.value.trim()
    if (value.length < 2) {
      products.value = []
      categories.value = []
      return
    }
    loading.value = true
    try {
      const res = await productService.suggest(value)
      products.value = (res.data?.products || []) as ProductCardData[]
      categories.value = (res.data?.categories || []) as CategoryData[]
    } finally {
      loading.value = false
    }
  }, 280)
}

/**
 * @description Commit search to results page
 * @returns {Promise<void>}
 */
async function goSearch(): Promise<void> {
  const value = q.value.trim()
  if (!value) return
  add(value)
  open.value = false
  await navigateTo(localePath({ path: '/search', query: { q: value } }))
}
//#endregion
</script>

<template>
  <div class="relative hidden md:block">
    <form class="flex items-center gap-1" @submit.prevent="goSearch">
      <div class="relative">
        <AppIcon
          name="search"
          :size="18"
          class-name="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-charcoal/45"
        />
        <input
          v-model="q"
          type="search"
          class="w-44 rounded-sm border border-sand-200 bg-white py-1.5 pe-3 ps-9 text-sm outline-none focus:border-tan focus-visible:ring-1 focus-visible:ring-tan lg:w-56"
          :placeholder="t('shop.searchPlaceholder')"
          :aria-label="t('nav.search')"
          @input="onInput"
          @focus="open = true"
        >
      </div>
    </form>
    <div
      v-if="open && (q.trim().length >= 2 || recent.length)"
      class="absolute inset-e-0 top-full z-50 mt-2 w-72 rounded-sm border border-sand-200 bg-cream p-3 shadow-soft"
    >
      <p v-if="loading" class="text-xs text-charcoal/50">{{ t('common.loading') }}</p>
      <div v-if="categories.length" class="mb-3">
        <p class="mb-1 text-xs uppercase tracking-widest text-charcoal/40">{{ t('shop.category') }}</p>
        <NuxtLink
          v-for="cat in categories"
          :key="cat.id"
          class="block py-1 text-sm hover:text-tan"
          :to="localePath({ path: '/shop', query: { categoryId: cat.id } })"
          @click="open = false"
        >
          {{ text(cat as unknown as Record<string, unknown>, 'name') }}
        </NuxtLink>
      </div>
      <div v-if="products.length">
        <p class="mb-1 text-xs uppercase tracking-widest text-charcoal/40">{{ t('nav.shop') }}</p>
        <NuxtLink
          v-for="product in products"
          :key="product.id"
          class="block py-1 text-sm hover:text-tan"
          :to="localePath(`/shop/${product.slug}`)"
          @click="open = false"
        >
          {{ text(product as unknown as Record<string, unknown>, 'name') }}
        </NuxtLink>
      </div>
      <div v-if="!loading && q.trim().length >= 2 && !products.length && !categories.length" class="text-xs text-charcoal/50">
        {{ t('shop.empty') }}
      </div>
      <div v-if="recent.length && q.trim().length < 2" class="text-xs">
        <p class="mb-1 uppercase tracking-widest text-charcoal/40">Recent</p>
        <button
          v-for="term in recent"
          :key="term"
          type="button"
          class="block py-1 hover:text-tan"
          @click="q = term; goSearch()"
        >
          {{ term }}
        </button>
      </div>
    </div>
  </div>
</template>
