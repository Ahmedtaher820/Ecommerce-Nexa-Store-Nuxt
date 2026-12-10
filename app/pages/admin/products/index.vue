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

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const categoryOptions = computed(() =>
  categories.value.map((category) => ({
    label: String(category.nameEn || ''),
    value: String(category.id || '')
  }))
)

const productColumns = computed(() => [
  { key: 'nameEn', label: 'Name' },
  { key: 'price', label: 'Price' },
  { key: 'isActive', label: t('admin.status') }
])
//#endregion
const form = reactive({
  slug: '',
  categoryId: '',
  nameEn: '',
  nameAr: '',
  descriptionEn: '',
  descriptionAr: '',
  price: 100,
  isFeatured: false,
  primaryImageUrl: '/images/products/product-01.svg',
  galleryImageUrl1: '/images/products/product-01-a.svg',
  galleryImageUrl2: '/images/products/product-01-b.svg',
  galleryImageUrl3: ''
})
const editForm = reactive({
  nameEn: '',
  nameAr: '',
  price: 100,
  isActive: true,
  primaryImageUrl: '',
  galleryImageUrl1: '',
  galleryImageUrl2: '',
  galleryImageUrl3: ''
})

/**
 * @description Build API image payload from URL fields (skips empty gallery slots)
 * @param {typeof form} source
 * @returns {Array<Record<string, unknown>>}
 */
function buildImagesFromFields(source: typeof form | typeof editForm) {
  const gallery = [source.galleryImageUrl1, source.galleryImageUrl2, source.galleryImageUrl3]
    .map((url) => url.trim())
    .filter(Boolean)
  const images: Array<Record<string, unknown>> = []
  if (source.primaryImageUrl.trim()) {
    images.push({ url: source.primaryImageUrl.trim(), isPrimary: true, sortOrder: 0 })
  }
  gallery.forEach((url, index) => {
    images.push({ url, isPrimary: false, sortOrder: index + 1 })
  })
  return images
}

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
    images: buildImagesFromFields(form),
    variants: [{ sku: `SKU-${Date.now()}`, stock: 10 }]
  })
  dialogOpen.value = false
  form.slug = ''
  form.nameEn = ''
  form.nameAr = ''
  form.primaryImageUrl = '/images/products/product-01.svg'
  form.galleryImageUrl1 = '/images/products/product-01-a.svg'
  form.galleryImageUrl2 = '/images/products/product-01-b.svg'
  form.galleryImageUrl3 = ''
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
  const rowImages = Array.isArray(row.images)
    ? ([...row.images] as Array<Record<string, unknown>>).sort(
        (a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
      )
    : []
  const primary =
    rowImages.find((img) => img.isPrimary)?.url || rowImages[0]?.url || '/images/products/product-01.svg'
  const gallery = rowImages
    .filter((img) => !img.isPrimary)
    .map((img) => String(img.url || ''))
  editForm.primaryImageUrl = String(primary)
  editForm.galleryImageUrl1 = gallery[0] || ''
  editForm.galleryImageUrl2 = gallery[1] || ''
  editForm.galleryImageUrl3 = gallery[2] || ''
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
    isActive: editForm.isActive,
    images: buildImagesFromFields(editForm)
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
      :columns="productColumns"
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
          :options="categoryOptions"
        />
        <AppInput
          v-model="form.primaryImageUrl"
          label="Primary image URL"
          placeholder="/images/products/product-01.svg"
        />
        <div v-if="form.primaryImageUrl" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="form.primaryImageUrl" alt="" class="mx-auto max-h-40 w-full object-contain p-2" >
        </div>
        <AppInput v-model="form.galleryImageUrl1" label="Gallery image 1" placeholder="/images/products/product-01-a.svg" />
        <div v-if="form.galleryImageUrl1" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="form.galleryImageUrl1" alt="" class="mx-auto max-h-28 w-full object-contain p-2" >
        </div>
        <AppInput v-model="form.galleryImageUrl2" label="Gallery image 2" />
        <div v-if="form.galleryImageUrl2" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="form.galleryImageUrl2" alt="" class="mx-auto max-h-28 w-full object-contain p-2" >
        </div>
        <AppInput v-model="form.galleryImageUrl3" label="Gallery image 3" />
        <div v-if="form.galleryImageUrl3" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="form.galleryImageUrl3" alt="" class="mx-auto max-h-28 w-full object-contain p-2" >
        </div>
        <AppButton type="submit" block data-testid="admin-product-save">{{ t('admin.save') }}</AppButton>
      </form>
    </AppDialog>

    <AppDialog v-model="editOpen" :title="t('admin.edit')">
      <form class="space-y-3 text-charcoal" data-testid="admin-product-edit-form" @submit.prevent="saveEdit">
        <AppInput v-model="editForm.nameEn" label="Name EN" required />
        <AppInput v-model="editForm.nameAr" label="Name AR" required />
        <AppInput v-model="editForm.price" label="Price" type="number" required />
        <AppInput v-model="editForm.primaryImageUrl" label="Primary image URL" />
        <div v-if="editForm.primaryImageUrl" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="editForm.primaryImageUrl" alt="" class="mx-auto max-h-40 w-full object-contain p-2" >
        </div>
        <AppInput v-model="editForm.galleryImageUrl1" label="Gallery image 1" />
        <div v-if="editForm.galleryImageUrl1" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="editForm.galleryImageUrl1" alt="" class="mx-auto max-h-28 w-full object-contain p-2" >
        </div>
        <AppInput v-model="editForm.galleryImageUrl2" label="Gallery image 2" />
        <div v-if="editForm.galleryImageUrl2" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="editForm.galleryImageUrl2" alt="" class="mx-auto max-h-28 w-full object-contain p-2" >
        </div>
        <AppInput v-model="editForm.galleryImageUrl3" label="Gallery image 3" />
        <div v-if="editForm.galleryImageUrl3" class="overflow-hidden rounded-sm border border-sand-200 bg-sand-50">
          <img :src="editForm.galleryImageUrl3" alt="" class="mx-auto max-h-28 w-full object-contain p-2" >
        </div>
        <AppButton type="submit" block data-testid="admin-product-update">{{ t('admin.save') }}</AppButton>
      </form>
    </AppDialog>
  </div>
</template>
