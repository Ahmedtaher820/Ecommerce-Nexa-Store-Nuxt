<script setup lang="ts">
/**
 * @description Product details page with SSR fetch, gallery zoom, recently viewed tracking
 * @returns {void}
 */
import type { ProductCardData, ProductDetails, ProductVariant } from '~/interfaces/product'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const { text } = useLocalized()
const productService = useProductService()
const cartService = useCartService()
const accountService = useAccountService()
const authStore = useAuthStore()
const cartStore = useCartStore()
const { track } = useRecentlyViewed()
const selectedVariant = ref<ProductVariant | null>(null)
const quantity = ref(1)
const tab = ref<'description' | 'reviews' | 'shipping'>('description')
const reviewForm = reactive({ rating: 5, title: '', body: '' })
const reviewSort = ref<'newest' | 'oldest' | 'rating_high' | 'rating_low'>('newest')
const reviewRatingFilter = ref<number | ''>('')
const reviewStats = ref<{ averageRating: number; reviewCount: number; distribution: Record<number, number> } | null>(null)
const commentDrafts = reactive<Record<string, string>>({})
const message = ref('')
const errorMessage = ref('')
const adding = ref(false)
const reviews = ref<Array<Record<string, unknown>>>([])
//#endregion

/***************************************
 **** Section Async Data Declaration ***
 **************************************/
//#region Async Data
const { data: detailRes, pending: loading, error } = await useAsyncData(
  () => `product-${String(route.params.slug)}`,
  async () => {
    const slug = String(route.params.slug)
    const productRes = await productService.bySlug(slug)
    let related: ProductCardData[] = []
    try {
      const relatedRes = await productService.related(slug)
      related = (relatedRes.data || []) as ProductCardData[]
    } catch {
      related = []
    }
    return {
      product: productRes.data as ProductDetails,
      related
    }
  },
  { watch: [() => route.params.slug] }
)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const product = computed(() => detailRes.value?.product || null)
const related = computed(() => detailRes.value?.related || [])
const name = computed(() =>
  product.value ? text(product.value as unknown as Record<string, unknown>, 'name') : ''
)
const description = computed(() =>
  product.value ? text(product.value as unknown as Record<string, unknown>, 'description') : ''
)
const colors = computed(() => {
  const variants = product.value?.variants || []
  const map = new Map<string, ProductVariant>()
  for (const variant of variants) {
    const key = variant.colorEn || variant.id
    if (!map.has(key)) map.set(key, variant)
  }
  return [...map.values()]
})
const price = computed(() => selectedVariant.value?.priceOverride || product.value?.price || 0)
//#endregion

/**
 * @description Load approved reviews + distribution for the current product
 * @returns {Promise<void>}
 */
async function loadReviews(): Promise<void> {
  if (!product.value) return
  try {
    const query: Record<string, string | number> = {
      productId: product.value.id,
      status: 'approved',
      sort: reviewSort.value
    }
    if (reviewRatingFilter.value) query.rating = reviewRatingFilter.value
    const [reviewRes, statsRes] = await Promise.all([
      accountService.reviews(query),
      accountService.reviewStats(product.value.id)
    ])
    reviews.value = reviewRes.data || []
    reviewStats.value = (statsRes.data as typeof reviewStats.value) || null
  } catch {
    reviews.value = []
  }
}

watch(
  product,
  async (value) => {
    selectedVariant.value = value?.variants?.[0] || null
    if (value) {
      track(value)
      await loadReviews()
    }
  },
  { immediate: true }
)

watch([reviewSort, reviewRatingFilter], () => {
  void loadReviews()
})

watch(
  error,
  (value) => {
    errorMessage.value = value ? t('errors.generic') : ''
  },
  { immediate: true }
)

const config = useRuntimeConfig()
const siteUrl = computed(() => String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, ''))
const canonicalPath = computed(() => localePath(`/shop/${String(route.params.slug)}`))

useSeoMeta({
  title: () => (name.value ? `${name.value} | Nexa Store` : 'Nexa Store'),
  description: () => description.value || t('footer.tagline'),
  ogTitle: () => name.value || 'Nexa Store',
  ogDescription: () => description.value || t('footer.tagline'),
  ogType: 'website',
  ogUrl: () => `${siteUrl.value}${canonicalPath.value}`,
  ogImage: () => product.value?.images?.[0]?.url || undefined,
  twitterCard: 'summary_large_image'
})

useHead(() => {
  const p = product.value
  const jsonLd = p
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: name.value,
        description: description.value,
        sku: p.variants?.[0]?.sku || p.slug,
        image: (p.images || []).map((img) => img.url),
        offers: {
          '@type': 'Offer',
          priceCurrency: 'USD',
          price: String(price.value),
          availability: 'https://schema.org/InStock',
          url: `${siteUrl.value}${canonicalPath.value}`
        },
        aggregateRating:
          p.reviewCount && p.averageRating
            ? {
                '@type': 'AggregateRating',
                ratingValue: p.averageRating,
                reviewCount: p.reviewCount
              }
            : undefined
      }
    : null

  return {
    link: [{ rel: 'canonical', href: `${siteUrl.value}${canonicalPath.value}` }],
    script: jsonLd
      ? [
          {
            type: 'application/ld+json',
            children: JSON.stringify(jsonLd)
          }
        ]
      : []
  }
})

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions

async function addToCart() {
  if (!authStore.isLoggedIn) {
    await navigateTo(localePath('/login'))
    return
  }
  if (!product.value) return
  adding.value = true
  message.value = ''
  try {
    const res = await cartService.add({
      productId: product.value.id,
      variantId: selectedVariant.value?.id,
      quantity: quantity.value
    })
    cartStore.setItems(
      (res.data.items || []).map((item) => ({
        id: item.id,
        productId: item.productId || item.product?.id || '',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        name: item.product ? text(item.product as unknown as Record<string, unknown>, 'name') : ''
      }))
    )
    message.value = t('shop.addToCart')
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  } finally {
    adding.value = false
  }
}

async function toggleWishlist() {
  if (!authStore.isLoggedIn || !product.value) {
    await navigateTo(localePath('/login'))
    return
  }
  await accountService.addWishlist(product.value.id)
  message.value = t('shop.addToWishlist')
}

async function submitReview() {
  if (!product.value) return
  try {
    await accountService.createReview({
      productId: product.value.id,
      rating: reviewForm.rating,
      title: reviewForm.title || undefined,
      body: reviewForm.body
    })
    message.value = t('shop.writeReview')
    reviewForm.body = ''
    reviewForm.title = ''
    await loadReviews()
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  }
}

async function reportReview(id: string) {
  try {
    await accountService.reportReview(id, 'Inappropriate or misleading content')
    message.value = 'Report submitted'
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  }
}

async function submitComment(reviewId: string) {
  const body = (commentDrafts[reviewId] || '').trim()
  if (!body) return
  try {
    await accountService.createComment(reviewId, body)
    commentDrafts[reviewId] = ''
    message.value = 'Comment added'
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  }
}
//#endregion

</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <div v-if="loading" class="grid gap-8 md:grid-cols-2">
      <AppSkeleton class-name="aspect-[4/5]" />
      <div class="space-y-4">
        <AppSkeleton class-name="h-10 w-2/3" />
        <AppSkeleton class-name="h-6 w-1/3" />
        <AppSkeleton class-name="h-24" />
      </div>
    </div>
    <div v-else-if="product" class="grid gap-10 lg:grid-cols-2">
      <ProductGallery :images="product.images || []" :alt="name" />
      <div>
        <p class="text-xs uppercase tracking-widest text-charcoal/50">
          <NuxtLink :to="localePath('/')">{{ t('nav.home') }}</NuxtLink>
          /
          <NuxtLink :to="localePath('/shop')">{{ t('nav.shop') }}</NuxtLink>
        </p>
        <h1 class="heading-display mt-3 text-4xl md:text-5xl">{{ name }}</h1>
        <AppRating class="mt-3" :value="product.averageRating" :count="product.reviewCount" show-value />
        <div class="mt-4 flex items-center gap-3">
          <p class="text-2xl font-medium"><FormattedCurrency :amount="price" /></p>
          <span v-if="product.compareAtPrice" class="text-charcoal/40 line-through">
            <FormattedCurrency :amount="product.compareAtPrice" />
          </span>
          <AppBadge v-if="product.compareAtPrice">24% {{ t('common.off') }}</AppBadge>
        </div>
        <p class="mt-5 text-sm leading-relaxed text-charcoal/75">{{ description }}</p>

        <div v-if="colors.length" class="mt-6">
          <p class="mb-2 text-sm font-medium">{{ t('shop.color') }}</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="variant in colors"
              :key="variant.id"
              type="button"
              class="h-8 w-8 rounded-full border-2"
              :class="selectedVariant?.id === variant.id ? 'border-charcoal' : 'border-sand-200'"
              :style="{ backgroundColor: variant.colorHex || '#d6cbbe' }"
              :aria-label="text(variant as unknown as Record<string, unknown>, 'color') || variant.sku"
              @click="selectedVariant = variant"
            />
          </div>
        </div>

        <div class="mt-6">
          <p class="mb-2 text-sm font-medium">{{ t('shop.quantity') }}</p>
          <div class="inline-flex items-center border border-sand-200">
            <button type="button" class="px-3 py-2" @click="quantity = Math.max(1, quantity - 1)">−</button>
            <span class="min-w-10 text-center">{{ quantity }}</span>
            <button type="button" class="px-3 py-2" @click="quantity += 1">+</button>
          </div>
        </div>

        <p v-if="message" class="mt-4 text-sm text-emerald-700">{{ message }}</p>
        <p v-if="errorMessage" class="mt-4 text-sm text-red-600">{{ errorMessage }}</p>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
          <AppButton data-testid="add-to-cart" :loading="adding" @click="addToCart">{{ t('shop.addToCart') }}</AppButton>
          <AppButton variant="secondary" data-testid="add-to-wishlist" @click="toggleWishlist">{{ t('shop.addToWishlist') }}</AppButton>
        </div>
      </div>
    </div>

    <div v-if="product" class="mt-14">
      <div class="flex gap-6 border-b border-sand-200 text-sm">
        <button type="button" :class="tab === 'description' ? 'border-b-2 border-charcoal pb-3' : 'pb-3 text-charcoal/50'" @click="tab = 'description'">
          {{ t('shop.description') }}
        </button>
        <button type="button" :class="tab === 'reviews' ? 'border-b-2 border-charcoal pb-3' : 'pb-3 text-charcoal/50'" @click="tab = 'reviews'">
          {{ t('shop.reviews') }} ({{ reviews.length }})
        </button>
        <button type="button" :class="tab === 'shipping' ? 'border-b-2 border-charcoal pb-3' : 'pb-3 text-charcoal/50'" @click="tab = 'shipping'">
          {{ t('shop.shipping') }}
        </button>
      </div>
      <div class="py-8 text-sm leading-relaxed text-charcoal/80">
        <p v-if="tab === 'description'">{{ description }}</p>
        <div v-else-if="tab === 'shipping'">{{ t('shop.shippingBody') }}</div>
        <div v-else class="space-y-6">
          <div v-if="reviewStats" class="grid gap-4 sm:grid-cols-[160px_1fr]">
            <div>
              <p class="text-3xl font-medium">{{ reviewStats.averageRating }}</p>
              <AppRating :value="reviewStats.averageRating" :count="reviewStats.reviewCount" show-value />
            </div>
            <div class="space-y-1 text-xs">
              <div v-for="star in [5,4,3,2,1]" :key="star" class="flex items-center gap-2">
                <span class="w-4">{{ star }}</span>
                <div class="h-2 flex-1 bg-sand-100">
                  <div
                    class="h-2 bg-tan"
                    :style="{
                      width: `${reviewStats.reviewCount ? Math.round(((reviewStats.distribution[star] || 0) / reviewStats.reviewCount) * 100) : 0}%`
                    }"
                  />
                </div>
                <span class="w-6 text-charcoal/50">{{ reviewStats.distribution[star] || 0 }}</span>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap gap-3">
            <AppSelect
              :model-value="reviewSort"
              label="Sort"
              :options="[
                { label: 'Newest', value: 'newest' },
                { label: 'Oldest', value: 'oldest' },
                { label: 'Highest', value: 'rating_high' },
                { label: 'Lowest', value: 'rating_low' }
              ]"
              @update:model-value="reviewSort = String($event) as typeof reviewSort"
            />
            <AppSelect
              :model-value="reviewRatingFilter === '' ? '' : reviewRatingFilter"
              label="Filter"
              :options="[
                { label: 'All ratings', value: '' },
                ...[5,4,3,2,1].map((n) => ({ label: `${n} stars`, value: n }))
              ]"
              @update:model-value="reviewRatingFilter = $event === '' ? '' : Number($event)"
            />
          </div>
          <AppEmptyState v-if="!reviews.length" :title="t('shop.noReviews')" />
          <article v-for="review in reviews" :key="String(review.id)" class="border-b border-sand-200 pb-4">
            <div class="flex items-center gap-3">
              <AppRating :value="Number(review.rating || 0)" />
              <AppBadge v-if="review.isVerifiedPurchase" tone="success">{{ t('shop.verifiedPurchase') }}</AppBadge>
            </div>
            <p class="mt-2 font-medium">{{ review.title }}</p>
            <p class="mt-1">{{ review.body }}</p>
            <div v-if="authStore.isLoggedIn" class="mt-3 flex flex-wrap gap-3 text-xs">
              <button type="button" class="underline" @click="reportReview(String(review.id))">Report</button>
            </div>
            <form
              v-if="authStore.isLoggedIn"
              class="mt-3 flex max-w-lg gap-2"
              @submit.prevent="submitComment(String(review.id))"
            >
              <AppInput
                :model-value="commentDrafts[String(review.id)] || ''"
                placeholder="Add a comment"
                class="flex-1"
                @update:model-value="commentDrafts[String(review.id)] = String($event)"
              />
              <AppButton type="submit" size="sm" variant="secondary">Comment</AppButton>
            </form>
          </article>
          <form
            v-if="authStore.isLoggedIn"
            class="max-w-lg space-y-3"
            data-testid="review-form"
            @submit.prevent="submitReview"
          >
            <h3 class="font-display text-2xl">{{ t('shop.writeReview') }}</h3>
            <AppInput v-model="reviewForm.title" :label="'Title'" />
            <AppInput v-model="reviewForm.body" :label="'Review'" data-testid="review-body" />
            <AppSelect
              :model-value="reviewForm.rating"
              :label="'Rating'"
              :options="[5,4,3,2,1].map((n) => ({ label: String(n), value: n }))"
              @update:model-value="reviewForm.rating = Number($event)"
            />
            <AppButton type="submit" data-testid="review-submit">{{ t('shop.writeReview') }}</AppButton>
          </form>
        </div>
      </div>
    </div>

    <div v-if="related.length" class="mt-10">
      <h2 class="heading-display mb-6 text-3xl">{{ t('shop.related') }}</h2>
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="item in related" :key="item.id" :product="item" />
      </div>
    </div>
  </section>
</template>
