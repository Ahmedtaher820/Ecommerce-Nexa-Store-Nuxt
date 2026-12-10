<script setup lang="ts">
/**
 * @description app/pages/admin/index.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
definePageMeta({ layout: 'admin', middleware: ['admin'] })
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t, locale } = useI18n()
const adminService = useAdminService()
const { format } = useMoney()
const loading = ref(true)
const overview = ref<Record<string, unknown> | null>(null)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const kpis = computed(() => (overview.value?.kpis as Record<string, number>) || {})
const salesSeries = computed(
  () => (overview.value?.salesSeries as Array<{ label: string; value: number }>) || []
)
const categories = computed(
  () =>
    (overview.value?.categories as Array<{ nameEn: string; nameAr: string; productCount: number }>) ||
    []
)
const recentOrders = computed(
  () => (overview.value?.recentOrders as Array<Record<string, unknown>>) || []
)
//#endregion

/***************************************
 **** Section Lifecycle Hooks  *********
 **************************************/
//#region Lifecycle Hooks
onMounted(async () => {
  try {
    const res = await adminService.overview()
    overview.value = res.data
  } finally {
    loading.value = false
  }
})
//#endregion
</script>

<template>
  <div>
    <h1 class="font-display text-3xl text-cream">{{ t('admin.dashboard') }}</h1>
    <div v-if="loading" class="mt-8 grid gap-4 md:grid-cols-4">
      <AppSkeleton v-for="n in 4" :key="n" class-name="h-28 bg-admin-border" />
    </div>
    <div v-else>
      <div class="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard :label="t('admin.totalSales')" :value="format(Number(kpis.totalSales || 0))" />
        <KpiCard :label="t('admin.totalOrders')" :value="String(kpis.totalOrders || 0)" />
        <KpiCard :label="t('admin.totalCustomers')" :value="String(kpis.totalCustomers || 0)" />
        <KpiCard :label="t('admin.conversion')" :value="`${kpis.conversionRate || 0}%`" />
      </div>
      <div class="mt-8 grid gap-6 xl:grid-cols-3">
        <div class="rounded-sm border border-admin-border bg-admin-sidebar p-5 xl:col-span-2">
          <h2 class="mb-4 text-sm uppercase tracking-widest text-cream/60">{{ t('admin.salesOverview') }}</h2>
          <SimpleLineChart :points="salesSeries" />
        </div>
        <div class="rounded-sm border border-admin-border bg-admin-sidebar p-5">
          <h2 class="mb-4 text-sm uppercase tracking-widest text-cream/60">{{ t('admin.topCategories') }}</h2>
          <ul class="space-y-3 text-sm">
            <li v-for="cat in categories" :key="cat.nameEn" class="flex justify-between">
              <span>{{ locale === 'ar' ? cat.nameAr : cat.nameEn }}</span>
              <span class="text-tan">{{ cat.productCount }}</span>
            </li>
          </ul>
        </div>
      </div>
      <div class="mt-8">
        <h2 class="mb-4 text-sm uppercase tracking-widest text-cream/60">{{ t('admin.recentOrders') }}</h2>
        <AdminTable
          :columns="[
            { key: 'orderNumber', label: 'Order' },
            { key: 'status', label: t('admin.status') },
            { key: 'grandTotal', label: t('cart.total') }
          ]"
          :rows="recentOrders"
        >
          <template #cell-grandTotal="{ row }">
            <FormattedCurrency :amount="Number(row.grandTotal || 0)" />
          </template>
        </AdminTable>
      </div>
    </div>
  </div>
</template>
