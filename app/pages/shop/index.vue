<script setup lang="ts">
/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t, locale } = useI18n()
const { data, pending, error } = await useFetch<{ data: Array<Record<string, unknown>> }>(
  '/api/products',
  {
    query: { pageSize: 12 }
  }
)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const products = computed(() => data.value?.data || [])
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-12">
    <h1 class="heading-display text-4xl">{{ t('nav.shop') }}</h1>
    <p v-if="pending" class="mt-6 text-sm text-charcoal/60">Loading…</p>
    <p v-else-if="error" class="mt-6 text-sm text-red-600">Failed to load products</p>
    <div v-else class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <article
        v-for="product in products"
        :key="String(product.id)"
        class="overflow-hidden rounded-sm border border-sand-200 bg-cream-50 shadow-soft"
      >
        <div class="aspect-[4/5] bg-sand-100" />
        <div class="p-4">
          <h2 class="font-display text-xl">
            {{ locale === 'ar' ? product.nameAr : product.nameEn }}
          </h2>
          <p class="mt-2 text-sm text-charcoal/70">${{ product.price }}</p>
          <NuxtLink class="mt-4 inline-block text-sm underline" :to="`/shop/${product.slug}`">
            View
          </NuxtLink>
        </div>
      </article>
    </div>
  </section>
</template>
