<script setup lang="ts">
/**
 * @description app/pages/admin/products/index.vue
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
const dialogOpen = ref(false)
const categories = ref<Array<Record<string, unknown>>>([])
const form = reactive({
  slug: '',
  categoryId: '',
  nameEn: '',
  nameAr: '',
  descriptionEn: '',
  descriptionAr: '',
  price: 100,
  isFeatured: false
})

async function load() {
  loading.value = true
  try {
    const [productsRes, categoriesRes] = await Promise.all([
      adminService.products({ pageSize: 50 }),
      adminService.categories()
    ])
    items.value = productsRes.data || []
    categories.value = categoriesRes.data || []
    if (!form.categoryId && categories.value[0]) form.categoryId = String(categories.value[0].id)
  } finally {
    loading.value = false
  }
}

async function create() {
  await adminService.createProduct({
    ...form,
    price: Number(form.price),
    descriptionEn: form.descriptionEn || 'Product description in English.',
    descriptionAr: form.descriptionAr || 'وصف المنتج بالعربية.',
    images: [],
    variants: [{ sku: `SKU-${Date.now()}`, stock: 10 }]
  })
  dialogOpen.value = false
  await load()
}

async function remove(id: string) {
  await adminService.deleteProduct(id)
  await load()
}

onMounted(load)
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between gap-4">
      <h1 class="font-display text-3xl">{{ t('admin.products') }}</h1>
      <AppButton @click="dialogOpen = true">{{ t('admin.create') }}</AppButton>
    </div>
    <AdminTable
      :loading="loading"
      :columns="[
        { key: 'nameEn', label: 'Name' },
        { key: 'price', label: 'Price' },
        { key: 'isActive', label: t('admin.status') }
      ]"
      :rows="items"
    >
      <template #cell-price="{ row }"><FormattedCurrency :amount="Number(row.price || 0)" /></template>
      <template #actions="{ row }">
        <button type="button" class="text-xs text-tan underline" @click="remove(String(row.id))">{{ t('admin.delete') }}</button>
      </template>
    </AdminTable>

    <AppDialog v-model="dialogOpen" :title="t('admin.create')">
      <form class="space-y-3 text-charcoal" @submit.prevent="create">
        <AppInput v-model="form.slug" label="Slug" required />
        <AppInput v-model="form.nameEn" label="Name EN" required />
        <AppInput v-model="form.nameAr" label="Name AR" required />
        <AppInput v-model="form.price" label="Price" type="number" required />
        <AppSelect
          v-model="form.categoryId"
          label="Category"
          :options="categories.map((c) => ({ label: String(c.nameEn), value: String(c.id) }))"
        />
        <AppButton type="submit" block>{{ t('admin.save') }}</AppButton>
      </form>
    </AppDialog>
  </div>
</template>
