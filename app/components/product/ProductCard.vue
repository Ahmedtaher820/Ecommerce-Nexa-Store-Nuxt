<script setup lang="ts">
/**
 * @description app/components/product/ProductCard.vue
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
const { text } = useLocalized()
const localePath = useLocalePath()
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const image = computed(() => {
  const images = props.product.images || []
  return images.find((img) => img.isPrimary)?.url || images[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'
})
const name = computed(() => text(props.product as unknown as Record<string, unknown>, 'name'))
//#endregion
</script>

<template>
  <article class="group motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-0.5">
    <NuxtLink :to="localePath(`/shop/${product.slug}`)" class="block overflow-hidden rounded-sm bg-sand-100">
      <img
        :src="image"
        :alt="name"
        class="aspect-[4/5] w-full object-cover transition duration-500 motion-safe:group-hover:scale-[1.03]"
        loading="lazy"
      >
    </NuxtLink>
    <div class="mt-3 flex items-start justify-between gap-3">
      <div>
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
      <button
        type="button"
        class="text-lg text-charcoal/40 hover:text-tan"
        :aria-label="wished ? 'Remove from wishlist' : 'Add to wishlist'"
        @click="emit('toggleWish', product.id)"
      >
        {{ wished ? '♥' : '♡' }}
      </button>
    </div>
  </article>
</template>
