<script setup lang="ts">
/**
 * @description app/components/shared/AppRating.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppRatingProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<AppRatingProps>(), {
  value: 0,
  size: 'sm',
  showValue: false
})
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const stars = computed(() => Array.from({ length: 5 }, (_, i) => i + 1 <= Math.round(props.value)))
//#endregion
</script>

<template>
  <div class="inline-flex items-center gap-1" :aria-label="`Rating ${value} of 5`">
    <span
      v-for="(filled, index) in stars"
      :key="index"
      :class="filled ? 'text-tan' : 'text-sand-200'"
      aria-hidden="true"
    >★</span>
    <span v-if="showValue" class="ms-1 text-xs text-charcoal/70">{{ value.toFixed(1) }}</span>
    <span v-if="count !== undefined" class="text-xs text-charcoal/50">({{ count }})</span>
  </div>
</template>
