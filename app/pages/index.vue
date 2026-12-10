<script setup lang="ts">
/**
 * @description Storefront home — hero, services, collections, featured/trending/new arrivals, newsletter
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
const loading = ref(true)
const featured = ref<ProductCardData[]>([])
const trending = ref<ProductCardData[]>([])
const newArrivals = ref<ProductCardData[]>([])
const categories = ref<CategoryData[]>([])
const newsletterEmail = ref('')
const newsletterDone = ref(false)
// Public asset paths must stay as template literals — Vite must not resolve them as modules
const heroImage = ['', '/images/products/product-01.svg'].join('')
const offerImage = ['', '/images/products/product-16.svg'].join('')
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Local newsletter subscribe stub (persists via future API)
 * @returns {void}
 */
function subscribeNewsletter(): void {
  if (!newsletterEmail.value.includes('@')) return
  newsletterDone.value = true
}
//#endregion

/***************************************
 **** Section Lifecycle Hooks  *********
 **************************************/
//#region Lifecycle Hooks
onMounted(async () => {
  try {
    const [featuredRes, trendingRes, newRes, categoriesRes] = await Promise.all([
      productService.list({ featured: true, pageSize: 4 }),
      productService.list({ trending: true, pageSize: 4 }),
      productService.list({ pageSize: 4, sort: 'newest' }),
      productService.categories()
    ])
    featured.value = featuredRes.data || []
    trending.value = trendingRes.data || []
    newArrivals.value = newRes.data || []
    categories.value = (categoriesRes.data || []).slice(0, 3)
  } finally {
    loading.value = false
  }
})
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useSeoMeta({
  title: () => 'Nexa Store',
  description: () => t('footer.tagline')
})
//#endregion
</script>

<template>
  <div>
    <section class="relative min-h-[78vh] overflow-hidden bg-sand-100">
      <img :src="heroImage" alt="" class="absolute inset-0 h-full w-full object-cover opacity-90" >
      <div class="absolute inset-0 bg-gradient-to-r from-cream/95 via-cream/70 to-transparent rtl:bg-gradient-to-l" />
      <div class="relative mx-auto flex min-h-[78vh] max-w-6xl items-center px-4 py-20">
        <div class="max-w-xl">
          <p class="text-xs uppercase tracking-[0.25em] text-tan">{{ t('home.heroEyebrow') }}</p>
          <h1 class="heading-display mt-4 text-5xl md:text-7xl">{{ t('home.heroTitle') }}</h1>
          <p class="mt-5 max-w-md text-base text-charcoal/75">{{ t('home.backendReady') }}</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <AppButton :to="localePath('/shop')" size="lg">{{ t('home.heroCta') }} →</AppButton>
            <AppButton :to="localePath('/shop')" variant="secondary" size="lg">{{ t('nav.collections') }}</AppButton>
          </div>
        </div>
      </div>
    </section>

    <section class="border-b border-sand-200 bg-cream-50">
      <div class="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
        <p class="text-center text-sm">{{ t('home.services.shipping') }}</p>
        <p class="text-center text-sm">{{ t('home.services.returns') }}</p>
        <p class="text-center text-sm">{{ t('home.services.payment') }}</p>
        <p class="text-center text-sm">{{ t('home.services.support') }}</p>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16">
      <div class="mb-8 flex items-end justify-between gap-4">
        <h2 class="heading-display text-3xl md:text-4xl">{{ t('home.trending') }}</h2>
        <NuxtLink class="text-sm text-tan hover:underline" :to="localePath('/shop')">{{ t('home.viewAll') }} →</NuxtLink>
      </div>
      <div class="grid gap-4 md:grid-cols-3">
        <NuxtLink
          v-for="category in categories"
          :key="category.id"
          :to="localePath({ path: '/shop', query: { categoryId: category.id } })"
          class="group relative aspect-[3/4] overflow-hidden rounded-sm bg-sand-100"
        >
          <img
            :src="category.imageUrl || '/images/categories/category-1.svg'"
            :alt="text(category as unknown as Record<string, unknown>, 'name')"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          >
          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 to-transparent p-4 text-cream">
            <p class="font-display text-2xl">{{ text(category as unknown as Record<string, unknown>, 'name') }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section class="bg-charcoal text-cream">
      <div class="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-tan">{{ t('home.specialOffer') }}</p>
          <h2 class="heading-display mt-3 text-4xl text-cream md:text-5xl">{{ t('home.offerTitle') }}</h2>
          <p class="mt-4 text-cream/70">{{ t('home.offerBody') }}</p>
          <AppButton class="mt-8" :to="localePath('/shop')" variant="secondary">{{ t('home.heroCta') }}</AppButton>
        </div>
        <img :src="offerImage" alt="" class="aspect-[4/3] w-full rounded-sm object-cover" >
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16">
      <h2 class="heading-display mb-8 text-3xl md:text-4xl">{{ t('home.featured') }}</h2>
      <div v-if="loading" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <AppSkeleton v-for="n in 4" :key="n" class-name="aspect-[4/5]" />
      </div>
      <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="product in featured" :key="product.id" :product="product" />
      </div>
    </section>

    <section class="bg-cream-50">
      <div class="mx-auto max-w-6xl px-4 py-16">
        <h2 class="heading-display mb-8 text-3xl">{{ t('home.trending') }}</h2>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCard v-for="product in trending" :key="product.id" :product="product" />
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16">
      <h2 class="heading-display mb-8 text-3xl">New arrivals</h2>
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="product in newArrivals" :key="product.id" :product="product" />
      </div>
    </section>

    <section class="border-t border-sand-200 bg-cream px-4 py-16">
      <div class="mx-auto max-w-xl text-center">
        <h2 class="heading-display text-3xl">Newsletter</h2>
        <p class="mt-3 text-sm text-charcoal/70">{{ t('footer.tagline') }}</p>
        <form v-if="!newsletterDone" class="mt-6 flex gap-3" @submit.prevent="subscribeNewsletter">
          <AppInput v-model="newsletterEmail" type="email" placeholder="you@email.com" class="flex-1" />
          <AppButton type="submit">Join</AppButton>
        </form>
        <p v-else class="mt-6 text-sm text-emerald-700">Thanks for joining.</p>
      </div>
    </section>
  </div>
</template>
