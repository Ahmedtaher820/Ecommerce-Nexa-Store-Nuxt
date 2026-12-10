<script setup lang="ts">
/**
 * @description app/pages/account/reviews.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

definePageMeta({ middleware: ['auth'] })
const { t } = useI18n()
const authStore = useAuthStore()
const accountService = useAccountService()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const res = await accountService.reviews()
    items.value = (res.data || []).filter((review) => review.userId === authStore.getUser?.id)
  } finally {
    loading.value = false
  }
}

async function remove(id: string) {
  await accountService.deleteReview(id)
  await load()
}

onMounted(load)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('account.reviews') }}</h1>
    <div v-if="loading" class="mt-8 space-y-3"><AppSkeleton class-name="h-24" /></div>
    <AppEmptyState v-else-if="!items.length" class="mt-8" :title="t('shop.noReviews')" />
    <div v-else class="mt-8 space-y-4">
      <article v-for="review in items" :key="String(review.id)" class="rounded-sm border border-sand-200 p-4">
        <AppRating :value="Number(review.rating || 0)" />
        <p class="mt-2 font-medium">{{ review.title }}</p>
        <p class="text-sm">{{ review.body }}</p>
        <p class="mt-2 text-xs text-charcoal/50">{{ review.status }}</p>
        <button type="button" class="mt-3 text-xs underline" @click="remove(String(review.id))">{{ t('admin.delete') }}</button>
      </article>
    </div>
  </section>
</template>
