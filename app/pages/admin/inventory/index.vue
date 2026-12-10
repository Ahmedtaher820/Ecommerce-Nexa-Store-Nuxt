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

/**
 * @description Admin inventory list with stock adjustments
 * @returns {void}
 */
definePageMeta({ layout: 'admin', middleware: ['admin'] })

const { t } = useI18n()
const adminService = useAdminService()
const rows = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)
const adjustingId = ref<string | null>(null)
const quantityDraft = ref(0)
const message = ref('')

async function load() {
  loading.value = true
  try {
    const res = await adminService.inventory()
    rows.value = res.data || []
  } finally {
    loading.value = false
  }
}

function startAdjust(row: Record<string, unknown>) {
  adjustingId.value = String(row.variantId)
  quantityDraft.value = Number(row.quantity || row.variantStock || 0)
}

async function saveAdjust() {
  if (!adjustingId.value) return
  await adminService.adjustInventory(adjustingId.value, Number(quantityDraft.value))
  message.value = 'Stock updated'
  adjustingId.value = null
  await load()
}

onMounted(load)
</script>

<template>
  <div>
    <h1 class="mb-2 font-display text-3xl">{{ t('admin.inventory') }}</h1>
    <p v-if="message" class="mb-4 text-sm text-tan">{{ message }}</p>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'productNameEn', label: t('admin.products') },
        { key: 'sku', label: 'SKU' },
        { key: 'quantity', label: 'Stock' },
        { key: 'lowStockThreshold', label: 'Low' }
      ]"
      :rows="rows"
    >
      <template #actions="{ row }">
        <div v-if="adjustingId === String(row.variantId)" class="flex items-center gap-2">
          <input
            v-model.number="quantityDraft"
            type="number"
            min="0"
            class="w-20 border border-admin-border bg-admin-panel px-2 py-1 text-xs text-cream"
          >
          <button type="button" class="text-xs text-tan underline" @click="saveAdjust">Save</button>
          <button type="button" class="text-xs text-cream/50 underline" @click="adjustingId = null">Cancel</button>
        </div>
        <button
          v-else
          type="button"
          class="text-xs text-tan underline"
          @click="startAdjust(row)"
        >
          Adjust
        </button>
      </template>
    </AdminTable>
  </div>
</template>
