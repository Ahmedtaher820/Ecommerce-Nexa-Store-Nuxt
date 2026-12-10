<script setup lang="ts">
/**
 * @description app/pages/account/wishlist.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/**
 * @description Account wishlist with remove and move-to-cart actions
 * @returns {void}
 */
import type { ProductCardData } from '~/interfaces/product'

definePageMeta({ middleware: ['auth'] })

const { t } = useI18n()
const accountService = useAccountService()
const cartService = useCartService()
const cartStore = useCartStore()
const { text } = useLocalized()
const items = ref<Array<Record<string, unknown>>>([])
const loading = ref(true)
const message = ref('')

async function load() {
  loading.value = true
  try {
    const res = await accountService.wishlist()
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

/**
 * @description Remove by productId (API path param)
 * @param {string} productId
 * @returns {Promise<void>}
 */
async function remove(productId: string): Promise<void> {
  await accountService.removeWishlist(productId)
  await load()
}

/**
 * @description Move wishlist product into cart
 * @param {string} productId
 * @returns {Promise<void>}
 */
async function moveToCart(productId: string): Promise<void> {
  const res = await accountService.moveWishlistToCart(productId)
  const cart = res.data as { items?: Array<Record<string, unknown>> }
  if (cart?.items) {
    cartStore.setItems(
      cart.items.map((item) => ({
        id: String(item.id),
        productId: String(item.productId || (item.product as { id?: string } | undefined)?.id || ''),
        quantity: Number(item.quantity || 1),
        unitPrice: Number(item.unitPrice || 0),
        name: item.product
          ? text(item.product as Record<string, unknown>, 'name')
          : undefined
      }))
    )
  } else {
    const cartRes = await cartService.get()
    cartStore.setItems(
      (cartRes.data.items || []).map((item) => ({
        id: item.id,
        productId: item.productId || item.product?.id || '',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        name: item.product ? text(item.product as unknown as Record<string, unknown>, 'name') : ''
      }))
    )
  }
  message.value = t('shop.addToCart')
  await load()
}

/**
 * @description Resolve product id from a wishlist row
 * @param {Record<string, unknown>} item
 * @returns {string}
 */
function productIdOf(item: Record<string, unknown>): string {
  if (item.productId) return String(item.productId)
  const product = item.product as { id?: string } | undefined
  return product?.id ? String(product.id) : ''
}

onMounted(load)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('account.wishlist') }}</h1>
    <p v-if="message" class="mt-3 text-sm text-emerald-700">{{ message }}</p>
    <div v-if="loading" class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <AppSkeleton v-for="n in 4" :key="n" class-name="aspect-[4/5]" />
    </div>
    <AppEmptyState v-else-if="!items.length" class="mt-8" :title="t('account.noWishlist')" />
    <div v-else class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="item in items" :key="String(item.id)">
        <ProductCard v-if="item.product" :product="(item.product as unknown as ProductCardData)" />
        <div class="mt-2 flex flex-wrap gap-3 text-xs">
          <button type="button" class="underline" @click="moveToCart(productIdOf(item))">
            {{ t('shop.addToCart') }}
          </button>
          <button type="button" class="underline" @click="remove(productIdOf(item))">
            {{ t('cart.remove') }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
