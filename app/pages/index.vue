<script setup lang="ts">
/**
 * @description Storefront home with SSR catalog sections, motion, testimonials, and newsletter
 * @returns {void}
 */
import type { CategoryData, ProductCardData } from '~/interfaces/product'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { text } = useLocalized()
const productService = useProductService()
const newsletterService = useNewsletterService()
const { fadeUp, staggerCard, heroMotion } = useMotionPresets()
const newsletterEmail = ref('')
const newsletterMessage = ref('')
const newsletterError = ref('')
const newsletterLoading = ref(false)
const heroImage = '/images/hero/hero-home.svg'
const offerImage = '/images/banners/promo-offer.svg'
const { items: recentlyViewed, load: loadRecent } = useRecentlyViewed()
//#endregion

/***************************************
 **** Section Async Data Declaration ***
 **************************************/
//#region Async Data
type HomeTestimonial = {
  id: string | number
  rating?: number
  title?: string
  body?: string
  authorName?: string
}

const emptyHome = {
  featured: [] as ProductCardData[],
  trending: [] as ProductCardData[],
  newArrivals: [] as ProductCardData[],
  bestSellers: [] as ProductCardData[],
  categories: [] as CategoryData[],
  testimonials: [] as HomeTestimonial[]
}

const { data: homeData, pending, refresh } = await useAsyncData('home-catalog', async () => {
  try {
    const [featuredRes, trendingRes, newRes, bestRes, categoriesRes, testimonialsRes] =
      await Promise.all([
        productService.list({ featured: true, pageSize: 8 }),
        productService.list({ trending: true, pageSize: 8 }),
        productService.list({ pageSize: 8, sort: 'newest' }),
        productService.list({ pageSize: 8, sort: 'popularity' }),
        productService.categories(),
        productService.testimonials()
      ])
    return {
      featured: (featuredRes.data || []) as ProductCardData[],
      trending: (trendingRes.data || []) as ProductCardData[],
      newArrivals: (newRes.data || []) as ProductCardData[],
      bestSellers: (bestRes.data || []) as ProductCardData[],
      categories: ((categoriesRes.data || []) as CategoryData[]).slice(0, 3),
      testimonials: (testimonialsRes.data || []) as HomeTestimonial[]
    }
  } catch {
    // Schema/seed may still be warming; render shell instead of failing SSR
    return emptyHome
  }
})
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const featured = computed(() => homeData.value?.featured || [])
const trending = computed(() => homeData.value?.trending || [])
const newArrivals = computed(() => homeData.value?.newArrivals || [])
const bestSellers = computed(() => homeData.value?.bestSellers || [])
const categories = computed(() => homeData.value?.categories || [])
const testimonials = computed(() => homeData.value?.testimonials || [])
const marqueeProducts = computed(() =>
  featured.value.length ? featured.value : newArrivals.value
)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Subscribe via newsletter API with validation feedback
 * @returns {Promise<void>}
 */
async function subscribeNewsletter(): Promise<void> {
  newsletterError.value = ''
  newsletterMessage.value = ''
  newsletterLoading.value = true
  try {
    await newsletterService.subscribe({
      email: newsletterEmail.value,
      locale: locale.value === 'ar' ? 'ar' : 'en'
    })
    newsletterMessage.value = t('home.newsletterSuccess')
    newsletterEmail.value = ''
  } catch (error: unknown) {
    newsletterError.value = error instanceof Error ? error.message : t('errors.generic')
  } finally {
    newsletterLoading.value = false
  }
}
//#endregion

/***************************************
 **** Section Lifecycle Hooks  *********
 **************************************/
//#region Lifecycle Hooks
onMounted(async () => {
  loadRecent()
  // If catalog was empty (background seed), retry a few times without blocking first paint
  if (!homeData.value?.featured?.length) {
    for (let attempt = 0; attempt < 4; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      await refresh()
      if (homeData.value?.featured?.length) break
    }
  }
})
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
const config = useRuntimeConfig()
const siteUrl = computed(() =>
  String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
)
const homePath = computed(() => localePath('/'))

useSeoMeta({
  title: () => 'Nexa Store',
  description: () => t('footer.tagline'),
  ogTitle: () => 'Nexa Store',
  ogDescription: () => t('footer.tagline'),
  ogType: 'website',
  ogUrl: () => `${siteUrl.value}${homePath.value === '/' ? '' : homePath.value}`,
  ogImage: () => `${siteUrl.value}/images/hero/hero-home.svg`,
  twitterCard: 'summary_large_image'
})

useHead(() => ({
  link: [{ rel: 'canonical', href: `${siteUrl.value}${homePath.value === '/' ? '' : homePath.value}` }],
  script: [
    {
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Nexa Store',
        url: siteUrl.value,
        description: t('footer.tagline')
      })
    }
  ]
}))
//#endregion
</script>

<template>
  <div>
    <section class="relative min-h-[78vh] overflow-hidden bg-sand-100">
      <img
        v-motion="heroMotion"
        :src="heroImage"
        alt=""
        class="hero-media absolute inset-0 h-full w-full object-cover opacity-90"
        width="1920"
        height="1080"
        fetchpriority="high"
        decoding="async"
        @error="($event.target as HTMLImageElement).src = '/images/hero/hero-home.svg'"
      >
      <div class="absolute inset-0 bg-gradient-to-r from-cream/95 via-cream/70 to-transparent rtl:bg-gradient-to-l" />
      <div class="relative mx-auto flex min-h-[78vh] max-w-6xl items-center px-4 py-20">
        <div v-motion="fadeUp" class="hero-copy max-w-xl">
          <p class="text-xs uppercase tracking-[0.25em] text-tan">{{ t('home.heroEyebrow') }}</p>
          <h1 class="heading-display mt-4 text-5xl md:text-7xl">Nexa</h1>
          <p class="mt-2 font-display text-3xl text-charcoal/80 md:text-4xl">{{ t('home.heroTitle') }}</p>
          <p class="mt-5 max-w-md text-base text-charcoal/75">{{ t('home.backendReady') }}</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <AppButton :to="localePath('/shop')" size="lg">
              {{ t('home.heroCta') }}
              <span class="ms-1 inline-block rtl:rotate-180">→</span>
            </AppButton>
            <AppButton :to="localePath('/collections')" variant="secondary" size="lg">
              {{ t('nav.collections') }}
            </AppButton>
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

    <section class="mx-auto max-w-6xl px-4 py-12">
      <ProductMarquee :products="marqueeProducts" :label="t('home.marqueeLabel')" />
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16">
      <div class="mb-8 flex items-end justify-between gap-4">
        <h2 class="heading-display text-3xl md:text-4xl">{{ t('home.trending') }}</h2>
        <NuxtLink class="text-sm text-tan hover:underline" :to="localePath('/collections')">
          {{ t('home.viewAll') }} →
        </NuxtLink>
      </div>
      <div class="grid gap-4 md:grid-cols-3">
        <NuxtLink
          v-for="(category, index) in categories"
          :key="category.id"
          v-motion="staggerCard(index)"
          :to="localePath(`/collections/${category.slug}`)"
          class="reveal-card group relative aspect-[3/4] overflow-hidden rounded-sm bg-sand-100"
        >
          <img
            :src="category.imageUrl || '/images/categories/category-1.svg'"
            :alt="text(category as unknown as Record<string, unknown>, 'name')"
            class="h-full w-full object-cover transition duration-500 motion-safe:group-hover:scale-105"
            width="640"
            height="853"
            loading="lazy"
            decoding="async"
            @error="($event.target as HTMLImageElement).src = '/images/categories/category-1.svg'"
          >
          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 to-transparent p-4 text-cream">
            <p class="font-display text-2xl">{{ text(category as unknown as Record<string, unknown>, 'name') }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section class="bg-charcoal text-cream">
      <div class="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2">
        <div v-motion="fadeUp">
          <p class="text-xs uppercase tracking-[0.2em] text-tan">{{ t('home.specialOffer') }}</p>
          <h2 class="heading-display mt-3 text-4xl text-cream md:text-5xl">{{ t('home.offerTitle') }}</h2>
          <p class="mt-4 text-cream/70">{{ t('home.offerBody') }}</p>
          <AppButton class="mt-8" :to="localePath('/shop')" variant="secondary">{{ t('home.heroCta') }}</AppButton>
        </div>
        <img
          :src="offerImage"
          alt=""
          class="aspect-[4/3] w-full rounded-sm object-cover"
          width="960"
          height="720"
          loading="lazy"
          decoding="async"
          @error="($event.target as HTMLImageElement).src = '/images/banners/promo-offer.svg'"
        >
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16">
      <h2 class="heading-display mb-8 text-3xl md:text-4xl">{{ t('home.featured') }}</h2>
      <div v-if="pending" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <AppSkeleton v-for="n in 4" :key="n" class-name="aspect-[4/5]" />
      </div>
      <p v-else-if="!featured.length" class="text-sm text-charcoal/60">
        {{ t('shop.empty') }}
      </p>
      <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(product, index) in featured.slice(0, 4)"
          :key="product.id"
          v-motion="staggerCard(index)"
        >
          <ProductCard :product="product" />
        </div>
      </div>
    </section>

    <section class="bg-cream-50">
      <div class="mx-auto max-w-6xl px-4 py-16">
        <h2 class="heading-display mb-8 text-3xl">{{ t('home.bestSellers') }}</h2>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(product, index) in bestSellers.slice(0, 4)"
            :key="product.id"
            v-motion="staggerCard(index)"
          >
            <ProductCard :product="product" />
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16">
      <h2 class="heading-display mb-8 text-3xl">{{ t('home.newArrivals') }}</h2>
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(product, index) in newArrivals.slice(0, 4)"
          :key="product.id"
          v-motion="staggerCard(index)"
        >
          <ProductCard :product="product" />
        </div>
      </div>
    </section>

    <section v-if="trending.length" class="border-t border-sand-200 bg-cream-50">
      <div class="mx-auto max-w-6xl px-4 py-16">
        <h2 class="heading-display mb-8 text-3xl">{{ t('home.trending') }}</h2>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(product, index) in trending.slice(0, 4)"
            :key="product.id"
            v-motion="staggerCard(index)"
          >
            <ProductCard :product="product" />
          </div>
        </div>
      </div>
    </section>

    <section v-if="recentlyViewed.length" class="border-t border-sand-200">
      <div class="mx-auto max-w-6xl px-4 py-16">
        <h2 class="heading-display mb-8 text-3xl">{{ t('home.recentlyViewed') }}</h2>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCard v-for="product in recentlyViewed" :key="product.id" :product="product" />
        </div>
      </div>
    </section>

    <section v-if="testimonials.length" class="mx-auto max-w-6xl px-4 py-16">
      <h2 class="heading-display mb-8 text-3xl">{{ t('home.testimonials') }}</h2>
      <div class="grid gap-6 md:grid-cols-3">
        <article
          v-for="(item, index) in testimonials"
          :key="String(item.id)"
          v-motion="staggerCard(index)"
          class="rounded-sm border border-sand-200 bg-cream-50 p-5"
        >
          <AppRating :value="Number(item.rating || 0)" />
          <p class="mt-3 font-medium">{{ item.title }}</p>
          <p class="mt-2 text-sm text-charcoal/70">{{ item.body }}</p>
          <p class="mt-4 text-xs uppercase tracking-widest text-charcoal/40">{{ item.authorName }}</p>
        </article>
      </div>
    </section>

    <section class="border-t border-sand-200 bg-cream px-4 py-16">
      <div class="mx-auto max-w-xl text-center">
        <h2 class="heading-display text-3xl">{{ t('home.newsletterTitle') }}</h2>
        <p class="mt-3 text-sm text-charcoal/70">{{ t('footer.tagline') }}</p>
        <form class="mt-6 flex gap-3" @submit.prevent="subscribeNewsletter">
          <AppInput v-model="newsletterEmail" type="email" placeholder="you@email.com" class="flex-1" required />
          <AppButton type="submit" :loading="newsletterLoading">{{ t('home.newsletterJoin') }}</AppButton>
        </form>
        <p v-if="newsletterMessage" class="mt-3 text-sm text-emerald-700">{{ newsletterMessage }}</p>
        <p v-if="newsletterError" class="mt-3 text-sm text-red-600">{{ newsletterError }}</p>
      </div>
    </section>
  </div>
</template>
