<script setup lang="ts">
/**
 * @description app/pages/admin/inventory/index.vue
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
const rows = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await adminService.products({ pageSize: 100 })
    const products = res.data || []
    rows.value = products.flatMap((product) => {
      const variants = (product.variants as Array<Record<string, unknown>> | undefined) || []
      if (!variants.length) {
        return [{ id: product.id, product: product.nameEn, sku: '-', stock: 0 }]
      }
      return variants.map((variant) => ({
        id: variant.id,
        product: product.nameEn,
        sku: variant.sku,
        stock: variant.stock
      }))
    })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.inventory') }}</h1>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'product', label: t('admin.products') },
        { key: 'sku', label: 'SKU' },
        { key: 'stock', label: 'Stock' }
      ]"
      :rows="rows"
    />
  </div>
</template>
