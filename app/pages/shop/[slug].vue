<script setup lang="ts">
/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const route = useRoute()
const { locale } = useI18n()
const slug = computed(() => String(route.params.slug))
const { data, pending, error } = await useFetch(() => `/api/products/${slug.value}`)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const product = computed(() => (data.value as { data?: Record<string, unknown> } | null)?.data)
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-12">
    <p v-if="pending">Loading…</p>
    <p v-else-if="error || !product">Product not found</p>
    <div v-else class="grid gap-10 md:grid-cols-2">
      <div class="aspect-square bg-sand-100" />
      <div>
        <h1 class="heading-display text-4xl">
          {{ locale === 'ar' ? product.nameAr : product.nameEn }}
        </h1>
        <p class="mt-4 text-2xl">${{ product.price }}</p>
        <p class="mt-6 text-charcoal/70">
          {{ locale === 'ar' ? product.descriptionAr : product.descriptionEn }}
        </p>
      </div>
    </div>
  </section>
</template>
