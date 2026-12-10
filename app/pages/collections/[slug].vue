<script setup lang="ts">
/**
 * @description Collection detail by category slug with product grid
 * @returns {void}
 */
import type { CategoryData, ProductCardData } from '~/interfaces/product'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { text } = useLocalized()
const productService = useProductService()
const { staggerCard, fadeUp } = useMotionPresets()
const slug = computed(() => String(route.params.slug || ''))
//#endregion

/***************************************
 **** Section Async Data Declaration ***
 **************************************/
//#region Async Data
const { data, pending, error } = await useAsyncData(
  () => `collection-${slug.value}`,
  async () => {
    const [catRes, productsRes] = await Promise.all([
      $fetch<{ data: CategoryData }>(`/api/categories/${slug.value}`),
      productService.list({ category: slug.value, pageSize: 24, sort: 'newest' })
    ])
    return {
      category: catRes.data,
      products: (productsRes.data || []) as ProductCardData[]
    }
  },
  { watch: [slug] }
)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const category = computed(() => data.value?.category)
const products = computed(() => data.value?.products || [])
const title = computed(() =>
  category.value
    ? text(category.value as unknown as Record<string, unknown>, 'name')
    : t('nav.collections')
)
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useSeoMeta({
  title: () => `${title.value} · Nexa`,
  description: () =>
    category.value
      ? text(category.value as unknown as Record<string, unknown>, 'description') ||
        t('pages.collectionsIntro')
      : t('pages.collectionsIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-12">
    <p class="text-sm text-charcoal/50">
      <NuxtLink class="hover:text-tan" :to="localePath('/collections')">{{ t('nav.collections') }}</NuxtLink>
      <span class="mx-2">/</span>
      <span>{{ title }}</span>
    </p>

    <div v-if="error" class="mt-10 rounded-sm border border-sand-200 bg-cream-50 p-8 text-center">
      <p class="heading-display text-3xl">{{ t('errors.generic') }}</p>
      <AppButton class="mt-6" :to="localePath('/collections')">{{ t('nav.collections') }}</AppButton>
    </div>

    <template v-else>
      <div v-motion="fadeUp" class="mt-6 max-w-3xl">
        <h1 class="heading-display text-4xl md:text-5xl">{{ title }}</h1>
        <p
          v-if="category"
          class="mt-4 text-charcoal/70"
        >
          {{ text(category as unknown as Record<string, unknown>, 'description') }}
        </p>
      </div>

      <div v-if="pending" class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <AppSkeleton v-for="n in 8" :key="n" class-name="aspect-[4/5]" />
      </div>
      <div v-else-if="!products.length" class="mt-10 text-charcoal/60">
        {{ t('shop.empty') }}
      </div>
      <div v-else class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(product, index) in products"
          :key="product.id"
          v-motion="staggerCard(index)"
        >
          <ProductCard :product="product" />
        </div>
      </div>
    </template>
  </section>
</template>
