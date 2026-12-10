<script setup lang="ts">
/**
 * @description Admin orders list with status updates
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

definePageMeta({ layout: 'admin', middleware: ['admin'] })

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const adminService = useAdminService()
const { orderStatusOptions } = useSelectOptions()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const columns = computed(() => [
  { key: 'orderNumber', label: 'Order' },
  { key: 'status', label: t('admin.status') },
  { key: 'paymentStatus', label: 'Payment' },
  { key: 'grandTotal', label: t('cart.total') }
])
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Load admin orders
 * @returns {Promise<void>}
 */
async function load() {
  loading.value = true
  try {
    const res = await adminService.orders({ pageSize: 50 })
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

/**
 * @description Persist an order status change
 * @param {string} id
 * @param {string} status
 * @returns {Promise<void>}
 */
async function setStatus(id: string, status: string) {
  await adminService.updateOrderStatus(id, status)
  await load()
}
//#endregion

onMounted(load)
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.orders') }}</h1>
    <AdminTable
      :loading="loading"
      :columns="columns"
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
            v-for="status in orderStatusOptions"
            :key="String(status.value)"
            :value="status.value"
          >
            {{ status.label }}
          </option>
        </select>
      </template>
    </AdminTable>
  </div>
</template>
