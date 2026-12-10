<script setup lang="ts">
/**
 * @description Product image gallery with thumbnails and click-to-zoom dialog
 * @param {ProductGalleryProps} props
 * @returns {void}
 */
import type { ProductGalleryProps } from '~/interfaces/product'

/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = defineProps<ProductGalleryProps>()
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const active = ref(0)
const zoomOpen = ref(false)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const sorted = computed(() =>
  [...props.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder)
)
const current = computed(
  () =>
    sorted.value[active.value]?.url ||
    ['', '/images/products/product-01.svg'].join('')
)
//#endregion
</script>

<template>
  <div>
    <button
      type="button"
      class="block w-full overflow-hidden rounded-sm bg-sand-100"
      :aria-label="'Zoom image'"
      @click="zoomOpen = true"
    >
      <img :src="current" :alt="alt" class="aspect-[4/5] w-full object-cover transition hover:scale-[1.02]" >
    </button>
    <div v-if="sorted.length > 1" class="mt-3 flex gap-2 overflow-x-auto">
      <button
        v-for="(img, index) in sorted"
        :key="img.id"
        type="button"
        class="h-16 w-16 shrink-0 overflow-hidden rounded-sm border-2"
        :class="index === active ? 'border-tan' : 'border-transparent'"
        @click="active = index"
      >
        <img :src="img.url" :alt="alt" class="h-full w-full object-cover" >
      </button>
    </div>

    <AppDialog v-model="zoomOpen" :title="alt" size="lg">
      <img :src="current" :alt="alt" class="max-h-[70vh] w-full object-contain" >
    </AppDialog>
  </div>
</template>
