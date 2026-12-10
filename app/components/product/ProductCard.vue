<script setup lang="ts">
/**
 * @description Product card with hover image swap, wishlist/cart feedback, and motion-safe zoom
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ProductCardProps } from '~/interfaces/product'

/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<ProductCardProps>(), { wished: false })
//#endregion

/***************************************
 **** Section Emits Declaration ********
 **************************************/
//#region Emits
const emit = defineEmits<{ toggleWish: [string] }>()
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const { text } = useLocalized()
const localePath = useLocalePath()
const authStore = useAuthStore()
const cartStore = useCartStore()
const accountService = useAccountService()
const cartService = useCartService()
const localWished = ref(props.wished)
const wishFlash = ref(false)
const cartFlash = ref(false)
const busy = ref(false)
//#endregion

watch(
  () => props.wished,
  (value) => {
    localWished.value = value
  }
)

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const images = computed(() => props.product.images || [])
const primaryImage = computed(() => {
  return (
    images.value.find((img) => img.isPrimary)?.url ||
    images.value[0]?.url ||
    '/images/products/product-01.svg'
  )
})
const secondaryImage = computed(() => {
  const primary = primaryImage.value
  const other = images.value.find((img) => img.url && img.url !== primary)
  return other?.url || ''
})
const name = computed(() => text(props.product as unknown as Record<string, unknown>, 'name'))
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Toggle wishlist with animated feedback; requires auth
 * @returns {Promise<void>}
 */
async function onToggleWish(): Promise<void> {
  emit('toggleWish', props.product.id)
  if (!authStore.isLoggedIn) {
    await navigateTo(localePath('/login'))
    return
  }
  if (busy.value) return
  busy.value = true
  try {
    if (localWished.value) {
      await accountService.removeWishlist(props.product.id)
      localWished.value = false
    } else {
      await accountService.addWishlist(props.product.id)
      localWished.value = true
    }
    wishFlash.value = true
    window.setTimeout(() => {
      wishFlash.value = false
    }, 600)
  } catch {
    // Keep UI calm; user can retry from account wishlist.
  } finally {
    busy.value = false
  }
}

/**
 * @description Quick-add product to cart with flash feedback
 * @returns {Promise<void>}
 */
async function onQuickAdd(): Promise<void> {
  if (!authStore.isLoggedIn) {
    await navigateTo(localePath('/login'))
    return
  }
  if (busy.value) return
  busy.value = true
  try {
    const res = await cartService.add({
      productId: props.product.id,
      quantity: 1
    })
    cartStore.setItems(
      (res.data.items || []).map((item) => ({
        id: item.id,
        productId: item.productId || item.product?.id || '',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        name: item.product
          ? text(item.product as unknown as Record<string, unknown>, 'name')
          : ''
      }))
    )
    cartFlash.value = true
    window.setTimeout(() => {
      cartFlash.value = false
    }, 700)
  } catch {
    await navigateTo(localePath(`/shop/${props.product.slug}`))
  } finally {
    busy.value = false
  }
}
//#endregion
</script>

<template>
  <article
    class="group relative motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-0.5"
    :class="{ 'flash-success': wishFlash || cartFlash }"
    data-testid="product-card"
  >
    <NuxtLink
      :to="localePath(`/shop/${product.slug}`)"
      class="relative block overflow-hidden rounded-sm bg-sand-100"
    >
      <img
        :src="primaryImage"
        :alt="name"
        class="aspect-[4/5] w-full object-cover transition duration-500 motion-safe:group-hover:scale-[1.04]"
        :class="secondaryImage ? 'motion-safe:group-hover:opacity-0' : ''"
        width="480"
        height="600"
        loading="lazy"
        decoding="async"
        @error="($event.target as HTMLImageElement).src = '/images/products/product-01.svg'"
      >
      <img
        v-if="secondaryImage"
        :src="secondaryImage"
        :alt="name"
        class="pointer-events-none absolute inset-0 aspect-[4/5] h-full w-full object-cover opacity-0 transition duration-500 motion-safe:group-hover:scale-[1.04] motion-safe:group-hover:opacity-100"
        width="480"
        height="600"
        loading="lazy"
        decoding="async"
        aria-hidden="true"
        @error="($event.target as HTMLImageElement).style.display = 'none'"
      >
    </NuxtLink>
    <div class="mt-3 flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="font-medium text-charcoal">
          <NuxtLink :to="localePath(`/shop/${product.slug}`)">{{ name }}</NuxtLink>
        </h3>
        <div class="mt-1 flex items-center gap-2 text-sm">
          <FormattedCurrency :amount="product.price" />
          <span v-if="product.compareAtPrice" class="text-charcoal/40 line-through">
            <FormattedCurrency :amount="product.compareAtPrice" />
          </span>
        </div>
        <AppRating class="mt-1" :value="product.averageRating" :count="product.reviewCount" />
      </div>
      <div class="flex shrink-0 flex-col gap-1">
        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-sm text-charcoal/40 transition hover:bg-sand-100 hover:text-tan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
          :aria-label="localWished ? t('shop.removeWishlist') : t('shop.addToWishlist')"
          :disabled="busy"
          data-testid="product-card-wishlist"
          @click.prevent="onToggleWish"
        >
          <AppIcon :name="localWished ? 'heart-filled' : 'heart'" :size="20" />
        </button>
        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-sm text-charcoal/40 transition hover:bg-sand-100 hover:text-tan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
          :aria-label="t('shop.addToCart')"
          :disabled="busy"
          data-testid="product-card-add"
          @click.prevent="onQuickAdd"
        >
          <AppIcon name="bag" :size="20" />
        </button>
      </div>
    </div>
  </article>
</template>
