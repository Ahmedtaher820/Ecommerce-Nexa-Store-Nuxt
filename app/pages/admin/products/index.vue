<script setup lang="ts">
/**
 * @description Admin products CRUD list with create, edit, and delete dialogs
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
const editOpen = ref(false)
const categories = ref<Array<Record<string, unknown>>>([])
const editingId = ref('')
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
const editForm = reactive({
  nameEn: '',
  nameAr: '',
  price: 100,
  isActive: true
})

/**
 * @description Load products and categories for the admin table
 * @returns {Promise<void>}
 */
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

/**
 * @description Create a product from the dialog form
 * @returns {Promise<void>}
 */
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
  form.slug = ''
  form.nameEn = ''
  form.nameAr = ''
  await load()
}

/**
 * @description Open the edit dialog for a product row
 * @param {Record<string, unknown>} row
 * @returns {void}
 */
function openEdit(row: Record<string, unknown>) {
  editingId.value = String(row.id)
  editForm.nameEn = String(row.nameEn || '')
  editForm.nameAr = String(row.nameAr || '')
  editForm.price = Number(row.price || 0)
  editForm.isActive = row.isActive !== false
  editOpen.value = true
}

/**
 * @description Persist product edits
 * @returns {Promise<void>}
 */
async function saveEdit() {
  if (!editingId.value) return
  await adminService.updateProduct(editingId.value, {
    nameEn: editForm.nameEn,
    nameAr: editForm.nameAr,
    price: Number(editForm.price),
    isActive: editForm.isActive
  })
  editOpen.value = false
  await load()
}

/**
 * @description Delete a product by id
 * @param {string} id
 * @returns {Promise<void>}
 */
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
      <AppButton data-testid="admin-create-product" @click="dialogOpen = true">{{ t('admin.create') }}</AppButton>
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
        <div class="flex gap-3">
          <button
            type="button"
            class="text-xs text-tan underline"
            data-testid="admin-edit-product"
            @click="openEdit(row)"
          >
            {{ t('admin.edit') }}
          </button>
          <button
            type="button"
            class="text-xs text-tan underline"
            data-testid="admin-delete-product"
            @click="remove(String(row.id))"
          >
            {{ t('admin.delete') }}
          </button>
        </div>
      </template>
    </AdminTable>

    <AppDialog v-model="dialogOpen" :title="t('admin.create')">
      <form class="space-y-3 text-charcoal" data-testid="admin-product-create-form" @submit.prevent="create">
        <AppInput v-model="form.slug" label="Slug" required />
        <AppInput v-model="form.nameEn" label="Name EN" required />
        <AppInput v-model="form.nameAr" label="Name AR" required />
        <AppInput v-model="form.price" label="Price" type="number" required />
        <AppSelect
          v-model="form.categoryId"
          label="Category"
          :options="categories.map((c) => ({ label: String(c.nameEn), value: String(c.id) }))"
        />
        <AppButton type="submit" block data-testid="admin-product-save">{{ t('admin.save') }}</AppButton>
      </form>
    </AppDialog>

    <AppDialog v-model="editOpen" :title="t('admin.edit')">
      <form class="space-y-3 text-charcoal" data-testid="admin-product-edit-form" @submit.prevent="saveEdit">
        <AppInput v-model="editForm.nameEn" label="Name EN" required />
        <AppInput v-model="editForm.nameAr" label="Name AR" required />
        <AppInput v-model="editForm.price" label="Price" type="number" required />
        <AppButton type="submit" block data-testid="admin-product-update">{{ t('admin.save') }}</AppButton>
      </form>
    </AppDialog>
  </div>
</template>
