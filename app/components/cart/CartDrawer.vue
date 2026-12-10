<script setup lang="ts">
/**
 * @description app/components/cart/CartDrawer.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const open = defineModel<boolean>({ required: true })
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const cartStore = useCartStore()
const cartService = useCartService()
const { text } = useLocalized()
const loading = ref(false)
const errorMessage = ref('')
const flash = ref(false)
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
  if (!useAuthStore().isLoggedIn) return
  loading.value = true
  try {
    const res = await cartService.get()
    const items = (res.data.items || []).map((item) => ({
      id: item.id,
      productId: item.productId || item.product?.id || '',
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      name: item.product ? text(item.product as unknown as Record<string, unknown>, 'name') : item.id
    }))
    cartStore.setItems(items)
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  } finally {
    loading.value = false
  }
}

async function removeItem(id: string) {
  await cartService.remove(id)
  await refresh()
}

watch(open, (value) => {
  if (value) void refresh()
})

watch(
  () => cartStore.getItemsCount,
  () => {
    flash.value = true
    window.setTimeout(() => {
      flash.value = false
    }, 600)
  }
)
//#endregion
</script>

<template>
  <AppDrawer v-model="open" :title="t('cart.title')" side="end">
    <p v-if="errorMessage" class="mb-3 text-sm text-red-600">{{ errorMessage }}</p>
    <div :class="flash ? 'flash-success' : ''">
    <div v-if="loading" class="space-y-3">
      <AppSkeleton class-name="h-20" />
      <AppSkeleton class-name="h-20" />
    </div>
    <AppEmptyState
      v-else-if="!cartStore.getItems.length"
      :title="t('cart.empty')"
      :description="t('cart.emptyHint')"
    >
      <AppButton :to="localePath('/shop')" @click="open = false">{{ t('cart.continue') }}</AppButton>
    </AppEmptyState>
    <div v-else class="space-y-4">
      <div v-for="item in cartStore.getItems" :key="item.id" class="flex items-start justify-between gap-3 border-b border-sand-200 pb-4">
        <div>
          <p class="font-medium">{{ item.name }}</p>
          <p class="text-sm text-charcoal/60">× {{ item.quantity }}</p>
          <FormattedCurrency :amount="item.unitPrice * item.quantity" />
        </div>
        <button type="button" class="text-xs underline" @click="removeItem(item.id)">{{ t('cart.remove') }}</button>
      </div>
      <div class="flex items-center justify-between font-medium">
        <span>{{ t('cart.subtotal') }}</span>
        <FormattedCurrency :amount="subtotal" />
      </div>
      <AppButton block :to="localePath('/checkout')" @click="open = false">{{ t('cart.checkout') }}</AppButton>
    </div>
    </div>
  </AppDrawer>
</template>
