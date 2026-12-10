<script setup lang="ts">
/**
 * @description Horizontal product marquee/carousel respecting reduced motion and RTL
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ProductCardData } from '~/interfaces/product'
import { useReducedMotion as useNexaReducedMotion } from '~/composables/useReducedMotion'

/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = defineProps<{
  products: ProductCardData[]
  label?: string
}>()
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const localePath = useLocalePath()
const { text } = useLocalized()
const { motionEnabled } = useNexaReducedMotion()
const track = ref<HTMLElement | null>(null)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const loopProducts = computed(() => {
  if (!props.products.length) return []
  if (!motionEnabled.value) return props.products
  return [...props.products, ...props.products]
})
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Scroll marquee by one card width in reading direction
 * @param {1 | -1} direction
 * @returns {void}
 */
function scrollByCard(direction: 1 | -1): void {
  const el = track.value
  if (!el) return
  const delta = Math.round(el.clientWidth * 0.7) * direction
  el.scrollBy({ left: delta, behavior: motionEnabled.value ? 'smooth' : 'auto' })
}
//#endregion
</script>

<template>
  <div v-if="products.length" class="relative" data-testid="product-marquee">
    <div class="mb-4 flex items-center justify-between gap-3">
      <p v-if="label" class="text-xs uppercase tracking-[0.2em] text-tan">{{ label }}</p>
      <div class="flex gap-2">
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-sand-200 text-charcoal transition hover:bg-sand-100"
          :aria-label="'Previous'"
          @click="scrollByCard(-1)"
        >
          <span class="rtl:inline ltr:hidden">→</span>
          <span class="ltr:inline rtl:hidden">←</span>
        </button>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-sand-200 text-charcoal transition hover:bg-sand-100"
          :aria-label="'Next'"
          @click="scrollByCard(1)"
        >
          <span class="rtl:inline ltr:hidden">←</span>
          <span class="ltr:inline rtl:hidden">→</span>
        </button>
      </div>
    </div>
    <div
      ref="track"
      class="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]"
      :class="motionEnabled ? 'marquee-track' : ''"
    >
      <NuxtLink
        v-for="(product, index) in loopProducts"
        :key="`${product.id}-${index}`"
        :to="localePath(`/shop/${product.slug}`)"
        class="w-44 shrink-0 sm:w-52"
      >
        <div class="overflow-hidden rounded-sm bg-sand-100">
          <img
            :src="
              product.images?.find((img) => img.isPrimary)?.url ||
              product.images?.[0]?.url ||
              '/images/products/product-01.svg'
            "
            :alt="text(product as unknown as Record<string, unknown>, 'name')"
            class="aspect-[4/5] w-full object-cover"
            loading="lazy"
            @error="($event.target as HTMLImageElement).src = '/images/products/product-01.svg'"
          >
        </div>
        <p class="mt-2 truncate text-sm font-medium">
          {{ text(product as unknown as Record<string, unknown>, 'name') }}
        </p>
        <p class="text-sm text-charcoal/70">
          <FormattedCurrency :amount="product.price" />
        </p>
      </NuxtLink>
    </div>
  </div>
</template>
