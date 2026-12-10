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

/**
 * @description Customer's own reviews with edit/delete
 * @returns {void}
 */
definePageMeta({ middleware: ['auth'] })

const { t } = useI18n()
const authStore = useAuthStore()
const accountService = useAccountService()
const { ratingValueOptions } = useSelectOptions()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)
const editingId = ref<string | null>(null)
const editForm = reactive({ rating: 5, title: '', body: '' })
const message = ref('')

async function load() {
  loading.value = true
  try {
    const userId = authStore.getUser?.id
    const res = await accountService.reviews(
      userId ? { userId, pageSize: 50 } : { pageSize: 50 }
    )
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

function startEdit(review: Record<string, unknown>) {
  editingId.value = String(review.id)
  editForm.rating = Number(review.rating || 5)
  editForm.title = String(review.title || '')
  editForm.body = String(review.body || '')
}

async function saveEdit() {
  if (!editingId.value) return
  await accountService.updateReview(editingId.value, { ...editForm })
  editingId.value = null
  message.value = 'Updated'
  await load()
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
    <p v-if="message" class="mt-3 text-sm text-emerald-700">{{ message }}</p>
    <div v-if="loading" class="mt-8 space-y-3"><AppSkeleton class-name="h-24" /></div>
    <AppEmptyState v-else-if="!items.length" class="mt-8" :title="t('shop.noReviews')" />
    <div v-else class="mt-8 space-y-4">
      <article v-for="review in items" :key="String(review.id)" class="rounded-sm border border-sand-200 p-4">
        <template v-if="editingId === String(review.id)">
          <div class="space-y-3">
            <AppInput v-model="editForm.title" label="Title" />
            <AppInput v-model="editForm.body" label="Review" />
            <AppSelect
              :model-value="editForm.rating"
              label="Rating"
              :options="ratingValueOptions"
              @update:model-value="editForm.rating = Number($event)"
            />
            <div class="flex gap-3">
              <AppButton type="button" @click="saveEdit">Save</AppButton>
              <AppButton type="button" variant="secondary" @click="editingId = null">Cancel</AppButton>
            </div>
          </div>
        </template>
        <template v-else>
          <AppRating :value="Number(review.rating || 0)" />
          <p class="mt-2 font-medium">{{ review.title }}</p>
          <p class="text-sm">{{ review.body }}</p>
          <p class="mt-2 text-xs text-charcoal/50">{{ review.status }}</p>
          <div class="mt-3 flex gap-3 text-xs">
            <button type="button" class="underline" @click="startEdit(review)">Edit</button>
            <button type="button" class="underline" @click="remove(String(review.id))">{{ t('admin.delete') }}</button>
          </div>
        </template>
      </article>
    </div>
  </section>
</template>
