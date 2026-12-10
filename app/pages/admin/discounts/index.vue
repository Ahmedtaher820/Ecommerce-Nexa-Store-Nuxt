<script setup lang="ts">
/**
 * @description app/pages/admin/discounts/index.vue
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
const form = reactive({ code: '', type: 'percent', value: 10, minSubtotal: 0 })

async function load() {
  loading.value = true
  try {
    const res = await adminService.coupons()
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

async function create() {
  await adminService.createCoupon({
    code: form.code,
    type: form.type,
    value: Number(form.value),
    minSubtotal: Number(form.minSubtotal || 0)
  })
  form.code = ''
  await load()
}

async function remove(id: string) {
  await adminService.deleteCoupon(id)
  await load()
}

onMounted(load)
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.discounts') }}</h1>
    <form class="mb-8 grid max-w-3xl gap-3 rounded-sm border border-admin-border p-4 md:grid-cols-4" @submit.prevent="create">
      <AppInput v-model="form.code" label="Code" />
      <AppSelect
        v-model="form.type"
        label="Type"
        :options="[
          { label: 'Percent', value: 'percent' },
          { label: 'Fixed', value: 'fixed' }
        ]"
      />
      <AppInput v-model="form.value" label="Value" type="number" />
      <div class="flex items-end"><AppButton type="submit">{{ t('admin.create') }}</AppButton></div>
    </form>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'code', label: 'Code' },
        { key: 'type', label: 'Type' },
        { key: 'value', label: 'Value' },
        { key: 'isActive', label: t('admin.status') }
      ]"
      :rows="items"
    >
      <template #actions="{ row }">
        <button type="button" class="text-xs text-tan underline" @click="remove(String(row.id))">{{ t('admin.delete') }}</button>
      </template>
    </AdminTable>
  </div>
</template>
