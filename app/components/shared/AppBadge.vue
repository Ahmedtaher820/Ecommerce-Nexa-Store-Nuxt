<script setup lang="ts">
/**
 * @description app/components/shared/AppBadge.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppBadgeProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<AppBadgeProps>(), { tone: 'accent' })
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const classes = computed(() => {
  const map = {
    neutral: 'bg-sand-100 text-charcoal',
    accent: 'bg-tan/20 text-tan-600',
    success: 'bg-emerald-100 text-emerald-800',
    danger: 'bg-red-100 text-red-700'
  }
  return `inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium ${map[props.tone]}`
})
//#endregion
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
