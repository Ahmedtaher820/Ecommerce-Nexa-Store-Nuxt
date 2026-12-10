<script setup lang="ts">
/**
 * @description app/pages/cart.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()
const cartStore = useCartStore()
const cartService = useCartService()
const { text } = useLocalized()
const loading = ref(true)
const errorMessage = ref('')
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
definePageMeta({ middleware: ['auth'] })
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const subtotal = computed(() =>
  cartStore.getItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
async function refresh() {
  loading.value = true
  try {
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
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  } finally {
    loading.value = false
  }
}

async function updateQty(id: string, quantity: number) {
  await cartService.update(id, Math.max(1, quantity))
  await refresh()
}

async function removeItem(id: string) {
  await cartService.remove(id)
  await refresh()
}
//#endregion

/***************************************
 **** Section Lifecycle Hooks  *********
 **************************************/
//#region Lifecycle Hooks
onMounted(() => {
  if (authStore.isLoggedIn) void refresh()
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('cart.title') }}</h1>
    <p v-if="errorMessage" class="mt-4 text-sm text-red-600">{{ errorMessage }}</p>
    <div v-if="loading" class="mt-8 space-y-3">
      <AppSkeleton class-name="h-24" />
      <AppSkeleton class-name="h-24" />
    </div>
    <AppEmptyState
      v-else-if="!cartStore.getItems.length"
      class="mt-8"
      :title="t('cart.empty')"
      :description="t('cart.emptyHint')"
    >
      <AppButton :to="localePath('/shop')">{{ t('cart.continue') }}</AppButton>
    </AppEmptyState>
    <div v-else class="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <div class="space-y-4">
        <article
          v-for="item in cartStore.getItems"
          :key="item.id"
          class="flex flex-wrap items-center justify-between gap-4 border-b border-sand-200 pb-4"
        >
          <div>
            <p class="font-medium">{{ item.name }}</p>
            <FormattedCurrency :amount="item.unitPrice" />
          </div>
          <div class="flex items-center gap-3">
            <button type="button" class="border border-sand-200 px-2" data-testid="cart-qty-dec" @click="updateQty(item.id, item.quantity - 1)">−</button>
            <span data-testid="cart-qty">{{ item.quantity }}</span>
            <button type="button" class="border border-sand-200 px-2" data-testid="cart-qty-inc" @click="updateQty(item.id, item.quantity + 1)">+</button>
            <button type="button" class="text-xs underline" @click="removeItem(item.id)">{{ t('cart.remove') }}</button>
          </div>
        </article>
      </div>
      <aside class="h-fit rounded-sm border border-sand-200 bg-cream-50 p-5">
        <div class="flex justify-between text-sm">
          <span>{{ t('cart.subtotal') }}</span>
          <FormattedCurrency :amount="subtotal" />
        </div>
        <div class="mt-2 flex justify-between font-medium">
          <span>{{ t('cart.total') }}</span>
          <FormattedCurrency :amount="subtotal" />
        </div>
        <AppButton class="mt-6" block :to="localePath('/checkout')">{{ t('cart.checkout') }}</AppButton>
      </aside>
    </div>
  </section>
</template>
