<script setup lang="ts">
/**
 * @description app/pages/admin/reviews/index.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

definePageMeta({ layout: 'admin', middleware: ['admin'] })
const { t } = useI18n()
const adminService = useAdminService()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const res = await adminService.reviews({ pageSize: 50, status: 'pending' })
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

async function moderate(id: string, status: string) {
  await adminService.moderateReview(id, status)
  await load()
}

onMounted(load)
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.reviews') }}</h1>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'rating', label: 'Rating' },
        { key: 'body', label: 'Body' },
        { key: 'status', label: t('admin.status') }
      ]"
      :rows="items"
    >
      <template #actions="{ row }">
        <button type="button" class="me-2 text-xs text-tan underline" @click="moderate(String(row.id), 'approved')">{{ t('admin.approve') }}</button>
        <button type="button" class="text-xs text-red-300 underline" @click="moderate(String(row.id), 'rejected')">{{ t('admin.reject') }}</button>
      </template>
    </AdminTable>
  </div>
</template>
