<script setup lang="ts">
/**
 * @description app/pages/admin/reports/index.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/**
 * @description Admin review reports moderation queue
 * @returns {void}
 */
definePageMeta({ layout: 'admin', middleware: ['admin'] })

const { t } = useI18n()
const adminService = useAdminService()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const res = await adminService.reviewReports()
    items.value = (res.data || []).map((row) => ({
      ...row,
      reviewBody: (row.review as { body?: string } | undefined)?.body || '',
      rating: (row.review as { rating?: number } | undefined)?.rating || ''
    }))
  } finally {
    loading.value = false
  }
}

async function resolve(id: string, status: 'resolved' | 'dismissed') {
  await adminService.resolveReviewReport(id, status)
  await load()
}

onMounted(load)
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.reports') || 'Review reports' }}</h1>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'reason', label: 'Reason' },
        { key: 'reviewBody', label: 'Review' },
        { key: 'rating', label: 'Rating' },
        { key: 'status', label: t('admin.status') }
      ]"
      :rows="items"
    >
      <template #actions="{ row }">
        <button type="button" class="me-2 text-xs text-tan underline" @click="resolve(String(row.id), 'resolved')">
          Resolve
        </button>
        <button type="button" class="text-xs text-cream/50 underline" @click="resolve(String(row.id), 'dismissed')">
          Dismiss
        </button>
      </template>
    </AdminTable>
  </div>
</template>
