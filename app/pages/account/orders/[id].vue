<script setup lang="ts">
/**
 * @description app/pages/account/orders/[id].vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/**
 * @description Customer order detail with line items and totals
 * @returns {void}
 */
definePageMeta({ middleware: ['auth'] })

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const orderService = useOrderService()
const { text } = useLocalized()

const { data, pending, error } = await useAsyncData(
  () => `order-${String(route.params.id)}`,
  () => orderService.byId(String(route.params.id)),
  { watch: [() => route.params.id] }
)

const order = computed(() => data.value?.data || null)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <p class="text-xs uppercase tracking-widest text-charcoal/50">
      <NuxtLink :to="localePath('/account/orders')">{{ t('account.orders') }}</NuxtLink>
    </p>
    <div v-if="pending" class="mt-6 space-y-3">
      <AppSkeleton class-name="h-10 w-1/3" />
      <AppSkeleton class-name="h-40" />
    </div>
    <p v-else-if="error" class="mt-6 text-sm text-red-600">{{ t('errors.generic') }}</p>
    <div v-else-if="order" class="mt-6">
      <h1 class="heading-display text-4xl">#{{ order.orderNumber || order.id }}</h1>
      <p class="mt-2 text-sm text-charcoal/60">{{ order.status }} · {{ order.paymentStatus }}</p>
      <div class="mt-8 space-y-3">
        <article
          v-for="item in (order.items as Array<Record<string, unknown>> | undefined) || []"
          :key="String(item.id)"
          class="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-3"
        >
          <div>
            <p class="font-medium">
              {{
                text(
                  { nameEn: item.productNameEn, nameAr: item.productNameAr } as Record<string, unknown>,
                  'name'
                )
              }}
            </p>
            <p class="text-xs text-charcoal/50">× {{ item.quantity }}</p>
          </div>
          <FormattedCurrency :amount="Number(item.lineTotal || 0)" />
        </article>
      </div>
      <aside class="mt-8 max-w-sm space-y-2 text-sm">
        <div class="flex justify-between"><span>{{ t('cart.subtotal') }}</span><FormattedCurrency :amount="Number(order.subtotal || 0)" /></div>
        <div class="flex justify-between"><span>{{ t('checkout.coupon') }}</span><FormattedCurrency :amount="Number(order.discountTotal || 0)" /></div>
        <div class="flex justify-between"><span>{{ t('checkout.method') }}</span><FormattedCurrency :amount="Number(order.shippingTotal || 0)" /></div>
        <div class="flex justify-between"><span>Tax</span><FormattedCurrency :amount="Number(order.taxTotal || 0)" /></div>
        <div class="flex justify-between font-medium"><span>{{ t('cart.total') }}</span><FormattedCurrency :amount="Number(order.grandTotal || 0)" /></div>
      </aside>
    </div>
  </section>
</template>
