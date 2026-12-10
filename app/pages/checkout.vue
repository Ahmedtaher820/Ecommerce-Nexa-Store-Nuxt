<script setup lang="ts">
/**
 * @description Multi-step checkout with server-aligned shipping, tax, and coupon preview
 * @returns {void}
 */
definePageMeta({ middleware: ['auth'] })
useSeoMeta({ robots: 'noindex, nofollow' })

import { SHIPPING_RATES, TAX_RATE } from '~/constants/pricing'

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const accountService = useAccountService()
const orderService = useOrderService()
const cartService = useCartService()
const couponService = useCouponService()
const cartStore = useCartStore()
const { text } = useLocalized()
const step = ref<1 | 2 | 3>(1)
const addresses = ref<Array<Record<string, unknown>>>([])
const addressId = ref('')
const shippingMethod = ref<'standard' | 'express'>('standard')
const paymentMethod = ref<'simulated_card' | 'simulated_cod'>('simulated_card')
const couponCode = ref('')
const discountTotal = ref(0)
const couponMessage = ref('')
const couponError = ref('')
const notes = ref('')
const loading = ref(false)
const errorMessage = ref('')
const orderId = ref('')
const orderNumber = ref('')
const newAddress = reactive({
  fullName: '',
  phone: '',
  line1: '',
  city: '',
  postalCode: '',
  country: 'SA'
})
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const subtotal = computed(() =>
  cartStore.getItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
)
const shippingFee = computed(() => SHIPPING_RATES[shippingMethod.value])
const taxable = computed(() => Math.max(0, subtotal.value - discountTotal.value))
const taxTotal = computed(() => Number((taxable.value * TAX_RATE).toFixed(2)))
const total = computed(() =>
  Number((taxable.value + shippingFee.value + taxTotal.value).toFixed(2))
)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
async function refreshCart() {
  const res = await cartService.get()
  cartStore.setItems(
    (res.data.items || []).map((item) => ({
      id: item.id,
      productId: item.productId || item.product?.id || '',
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      name: item.product ? text(item.product as unknown as Record<string, unknown>, 'name') : ''
    }))
  )
}

async function loadAddresses() {
  const res = await accountService.addresses()
  addresses.value = res.data || []
  const defaultAddress = addresses.value.find((a) => a.isDefault) || addresses.value[0]
  addressId.value = String(defaultAddress?.id || '')
}

async function addAddress() {
  await accountService.createAddress({ ...newAddress, label: 'home', isDefault: !addresses.value.length })
  await loadAddresses()
}

async function applyCoupon() {
  couponError.value = ''
  couponMessage.value = ''
  discountTotal.value = 0
  if (!couponCode.value.trim()) return
  try {
    const res = await couponService.validate({
      code: couponCode.value.trim(),
      subtotal: subtotal.value
    })
    discountTotal.value = res.data.discountTotal
    couponMessage.value = `${res.data.code}: −${res.data.discountTotal}`
  } catch (error: unknown) {
    couponError.value = error instanceof Error ? error.message : t('errors.generic')
  }
}

async function placeOrder() {
  loading.value = true
  errorMessage.value = ''
  try {
    if (!addressId.value && (!newAddress.fullName || !newAddress.line1 || !newAddress.city)) {
      errorMessage.value = t('checkout.address')
      loading.value = false
      return
    }
    const body = {
      addressId: addressId.value || undefined,
      shippingAddress: addressId.value
        ? undefined
        : {
            fullName: newAddress.fullName,
            phone: newAddress.phone,
            line1: newAddress.line1,
            city: newAddress.city,
            postalCode: newAddress.postalCode,
            country: newAddress.country
          },
      shippingMethod: shippingMethod.value,
      paymentMethod: paymentMethod.value,
      couponCode: couponCode.value || undefined,
      notes: notes.value || undefined
    }
    const res = await orderService.checkout(body)
    orderId.value = String(res.data.id || '')
    orderNumber.value = String(res.data.orderNumber || res.data.id || '')
    cartStore.resetCartData()
    step.value = 3
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  } finally {
    loading.value = false
  }
}
//#endregion

onMounted(async () => {
  await Promise.all([refreshCart(), loadAddresses()])
})
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('checkout.title') }}</h1>
    <div class="mt-6 flex gap-4 text-sm">
      <span :class="step >= 1 ? 'text-charcoal' : 'text-charcoal/40'">1. {{ t('checkout.shipping') }}</span>
      <span :class="step >= 2 ? 'text-charcoal' : 'text-charcoal/40'">2. {{ t('checkout.payment') }}</span>
      <span :class="step >= 3 ? 'text-charcoal' : 'text-charcoal/40'">3. {{ t('checkout.confirm') }}</span>
    </div>

    <div v-if="step < 3" class="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <div class="space-y-6">
        <div v-if="step === 1" class="space-y-4">
          <h2 class="font-display text-2xl">{{ t('checkout.address') }}</h2>
          <label
            v-for="address in addresses"
            :key="String(address.id)"
            class="flex cursor-pointer gap-3 rounded-sm border border-sand-200 p-4"
          >
            <input
              v-model="addressId"
              type="radio"
              data-testid="checkout-address"
              :value="String(address.id)"
            >
            <span class="text-sm">
              <strong>{{ address.fullName }}</strong><br>
              {{ address.line1 }}, {{ address.city }} {{ address.postalCode }}
            </span>
          </label>
          <details class="rounded-sm border border-dashed border-sand-200 p-4">
            <summary>{{ t('checkout.addAddress') }}</summary>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <AppInput v-model="newAddress.fullName" :label="t('auth.fullName')" />
              <AppInput v-model="newAddress.phone" label="Phone" />
              <AppInput v-model="newAddress.line1" label="Address" />
              <AppInput v-model="newAddress.city" label="City" />
              <AppInput v-model="newAddress.postalCode" label="Postal code" />
              <AppButton type="button" @click="addAddress">{{ t('checkout.addAddress') }}</AppButton>
            </div>
          </details>
          <div>
            <p class="mb-2 font-medium">{{ t('checkout.method') }}</p>
            <label class="mb-2 flex gap-2 text-sm">
              <input v-model="shippingMethod" type="radio" value="standard">
              {{ t('checkout.standard') }} ({{ SHIPPING_RATES.standard }})
            </label>
            <label class="flex gap-2 text-sm">
              <input v-model="shippingMethod" type="radio" value="express">
              {{ t('checkout.express') }} ({{ SHIPPING_RATES.express }})
            </label>
          </div>
          <AppButton @click="step = 2">{{ t('checkout.payment') }} →</AppButton>
        </div>

        <div v-else class="space-y-4">
          <h2 class="font-display text-2xl">{{ t('checkout.paymentMethod') }}</h2>
          <p class="rounded-sm bg-tan/15 px-3 py-2 text-sm text-tan-600">{{ t('checkout.simulatedNote') }}</p>
          <label class="mb-2 flex gap-2 text-sm">
            <input v-model="paymentMethod" type="radio" value="simulated_card">
            {{ t('checkout.card') }}
          </label>
          <label class="flex gap-2 text-sm">
            <input v-model="paymentMethod" type="radio" value="simulated_cod">
            {{ t('checkout.cod') }}
          </label>
          <div class="flex flex-wrap items-end gap-2">
            <AppInput v-model="couponCode" :label="t('checkout.coupon')" class="flex-1" data-testid="coupon-input" />
            <AppButton type="button" variant="secondary" data-testid="coupon-apply" @click="applyCoupon">Apply</AppButton>
          </div>
          <p v-if="couponMessage" class="text-sm text-emerald-700">{{ couponMessage }}</p>
          <p v-if="couponError" class="text-sm text-red-600">{{ couponError }}</p>
          <AppInput v-model="notes" :label="t('checkout.notes')" />
          <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
          <div class="flex gap-3">
            <AppButton variant="secondary" @click="step = 1">← {{ t('checkout.shipping') }}</AppButton>
            <AppButton data-testid="place-order" :loading="loading" @click="placeOrder">{{ t('checkout.placeOrder') }} →</AppButton>
          </div>
        </div>
      </div>

      <aside class="h-fit rounded-sm border border-sand-200 bg-cream-50 p-5">
        <h3 class="font-medium">{{ t('checkout.summary') }}</h3>
        <div class="mt-4 space-y-2 text-sm">
          <div class="flex justify-between"><span>{{ t('cart.subtotal') }}</span><FormattedCurrency :amount="subtotal" /></div>
          <div v-if="discountTotal" class="flex justify-between text-emerald-700">
            <span>{{ t('checkout.coupon') }}</span>
            <span>−<FormattedCurrency :amount="discountTotal" /></span>
          </div>
          <div class="flex justify-between"><span>{{ t('checkout.method') }}</span><FormattedCurrency :amount="shippingFee" /></div>
          <div class="flex justify-between"><span>Tax</span><FormattedCurrency :amount="taxTotal" /></div>
          <div class="flex justify-between font-medium"><span>{{ t('cart.total') }}</span><FormattedCurrency :amount="total" /></div>
        </div>
      </aside>
    </div>

    <div v-else class="mt-10 max-w-lg">
      <AppEmptyState :title="t('checkout.success')" :description="orderNumber ? `#${orderNumber}` : undefined">
        <AppButton :to="localePath(orderId ? `/account/orders/${orderId}` : '/account/orders')">
          {{ t('account.orders') }}
        </AppButton>
      </AppEmptyState>
    </div>
  </section>
</template>
