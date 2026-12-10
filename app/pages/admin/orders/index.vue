<script setup lang="ts">
/**
 * @description app/pages/admin/orders/index.vue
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
    const res = await adminService.orders({ pageSize: 50 })
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

async function setStatus(id: string, status: string) {
  await adminService.updateOrderStatus(id, status)
  await load()
}

onMounted(load)
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.orders') }}</h1>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'orderNumber', label: 'Order' },
        { key: 'status', label: t('admin.status') },
        { key: 'paymentStatus', label: 'Payment' },
        { key: 'grandTotal', label: t('cart.total') }
      ]"
      :rows="items"
    >
      <template #cell-grandTotal="{ row }"><FormattedCurrency :amount="Number(row.grandTotal || 0)" /></template>
      <template #actions="{ row }">
        <select
          class="rounded-sm border border-admin-border bg-transparent px-2 py-1 text-xs"
          data-testid="admin-order-status"
          :value="String(row.status)"
          @change="setStatus(String(row.id), ($event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="status in ['pending','confirmed','paid','processing','shipped','delivered','cancelled','refunded']"
            :key="status"
            :value="status"
          >{{ status }}</option>
        </select>
      </template>
    </AdminTable>
  </div>
</template>
