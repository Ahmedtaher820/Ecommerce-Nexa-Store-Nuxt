<script setup lang="ts">
/**
 * @description app/pages/admin/categories/index.vue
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
const form = reactive({
  slug: '',
  nameEn: '',
  nameAr: '',
  descriptionEn: 'Category',
  descriptionAr: 'تصنيف'
})

async function load() {
  loading.value = true
  try {
    const res = await adminService.categories()
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

async function create() {
  await adminService.createCategory({ ...form })
  Object.assign(form, { slug: '', nameEn: '', nameAr: '' })
  await load()
}

async function remove(id: string) {
  await adminService.deleteCategory(id)
  await load()
}

onMounted(load)
</script>

<template>
  <div>
    <h1 class="mb-6 font-display text-3xl">{{ t('admin.categories') }}</h1>
    <form class="mb-8 grid max-w-3xl gap-3 rounded-sm border border-admin-border p-4 md:grid-cols-2" @submit.prevent="create">
      <AppInput v-model="form.slug" label="Slug" />
      <AppInput v-model="form.nameEn" label="Name EN" />
      <AppInput v-model="form.nameAr" label="Name AR" />
      <div class="flex items-end"><AppButton type="submit">{{ t('admin.create') }}</AppButton></div>
    </form>
    <AdminTable
      :loading="loading"
      :columns="[{ key: 'nameEn', label: 'EN' }, { key: 'nameAr', label: 'AR' }, { key: 'slug', label: 'Slug' }]"
      :rows="items"
    >
      <template #actions="{ row }">
        <button type="button" class="text-xs text-tan underline" @click="remove(String(row.id))">{{ t('admin.delete') }}</button>
      </template>
    </AdminTable>
  </div>
</template>
