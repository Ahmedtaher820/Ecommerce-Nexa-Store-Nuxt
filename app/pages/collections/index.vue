<script setup lang="ts">
/**
 * @description Collections index — browsable category grid linking to collection detail
 * @returns {void}
 */
import type { CategoryData } from '~/interfaces/product'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const { text } = useLocalized()
const productService = useProductService()
const { staggerCard, fadeUp } = useMotionPresets()
//#endregion

/***************************************
 **** Section Async Data Declaration ***
 **************************************/
//#region Async Data
const { data, pending } = await useAsyncData('collections-index', async () => {
  const res = await productService.categories()
  return (res.data || []) as CategoryData[]
})
const categories = computed(() => data.value || [])
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useSeoMeta({
  title: () => `${t('nav.collections')} · Nexa`,
  description: () => t('pages.collectionsIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-12">
    <div v-motion="fadeUp">
      <h1 class="heading-display text-4xl md:text-5xl">{{ t('nav.collections') }}</h1>
      <p class="mt-4 max-w-2xl text-charcoal/70">{{ t('pages.collectionsIntro') }}</p>
    </div>

    <div v-if="pending" class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <AppSkeleton v-for="n in 6" :key="n" class-name="aspect-[3/4]" />
    </div>

    <div v-else class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="(category, index) in categories"
        :key="category.id"
        v-motion="staggerCard(index)"
        :to="localePath(`/collections/${category.slug}`)"
        class="group relative aspect-[3/4] overflow-hidden rounded-sm bg-sand-100"
        data-testid="collection-card"
      >
        <img
          :src="category.imageUrl || '/images/categories/category-1.svg'"
          :alt="text(category as unknown as Record<string, unknown>, 'name')"
          class="h-full w-full object-cover transition duration-500 motion-safe:group-hover:scale-105"
          loading="lazy"
        >
        <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/75 to-transparent p-5 text-cream">
          <p class="font-display text-2xl">{{ text(category as unknown as Record<string, unknown>, 'name') }}</p>
          <p class="mt-1 text-sm text-cream/80">{{ t('pages.exploreCollection') }}</p>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
