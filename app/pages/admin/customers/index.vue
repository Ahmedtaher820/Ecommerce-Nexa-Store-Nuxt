<script setup lang="ts">
/**
 * @description app/pages/admin/customers/index.vue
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
onMounted(async () => {
  try {
    const res = await adminService.customers({ pageSize: 50 })
    items.value = res.data || []
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.customers') }}</h1>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'fullName', label: t('auth.fullName') },
        { key: 'email', label: t('auth.email') },
        { key: 'phone', label: 'Phone' }
      ]"
      :rows="items"
    />
  </div>
</template>
