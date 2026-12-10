<script setup lang="ts">
/**
 * @description app/pages/account/orders.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

definePageMeta({ middleware: ['auth'] })
useSeoMeta({ robots: 'noindex, nofollow' })
const { t } = useI18n()
const localePath = useLocalePath()
const orderService = useOrderService()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await orderService.mine()
    items.value = res.data || []
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('account.orders') }}</h1>
    <div v-if="loading" class="mt-8 space-y-3"><AppSkeleton class-name="h-20" /><AppSkeleton class-name="h-20" /></div>
    <AppEmptyState v-else-if="!items.length" class="mt-8" :title="t('account.noOrders')" />
    <div v-else class="mt-8 space-y-3">
      <NuxtLink
        v-for="order in items"
        :key="String(order.id)"
        :to="localePath(`/account/orders/${order.id}`)"
        class="block rounded-sm border border-sand-200 p-4 transition hover:border-tan"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="font-medium">#{{ order.orderNumber || order.id }}</p>
            <p class="text-sm text-charcoal/60">{{ order.status }} · {{ order.paymentStatus }}</p>
          </div>
          <FormattedCurrency :amount="Number(order.grandTotal || 0)" />
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
