<script setup lang="ts">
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
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200'
)
//#endregion
</script>

<template>
  <div>
    <div class="overflow-hidden rounded-sm bg-sand-100">
      <img :src="current" :alt="alt" class="aspect-[4/5] w-full object-cover" >
    </div>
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
  </div>
</template>
