<script setup lang="ts">
/**
 * @description app/components/admin/SimpleLineChart.vue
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
const props = defineProps<{ points: Array<{ label: string; value: number }> }>()
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const path = computed(() => {
  if (!props.points.length) return ''
  const max = Math.max(...props.points.map((p) => p.value), 1)
  const step = 100 / Math.max(props.points.length - 1, 1)
  return props.points
    .map((point, index) => {
      const x = index * step
      const y = 40 - (point.value / max) * 34
      return `${index === 0 ? 'M' : 'L'}${x},${y}`
    })
    .join(' ')
})
//#endregion
</script>

<template>
  <svg viewBox="0 0 100 44" class="h-40 w-full" role="img" aria-label="Sales chart">
    <path :d="path" fill="none" stroke="#C4A574" stroke-width="1.5" />
  </svg>
</template>
