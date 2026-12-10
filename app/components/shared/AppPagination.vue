<script setup lang="ts">
/**
 * @description app/components/shared/AppPagination.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppPaginationProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<AppPaginationProps>(), { disabled: false })
//#endregion

/***************************************
 **** Section Emits Declaration ********
 **************************************/
//#region Emits
const emit = defineEmits<{ change: [number] }>()
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const pages = computed(() => {
  const total = Math.max(1, props.totalPages)
  const current = props.page
  const windowSize = 5
  const tentativeStart = Math.max(1, current - Math.floor(windowSize / 2))
  const end = Math.min(total, tentativeStart + windowSize - 1)
  const start = Math.max(1, end - windowSize + 1)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})
//#endregion
</script>

<template>
  <nav class="flex items-center justify-center gap-2" aria-label="Pagination">
    <button
      type="button"
      class="rounded-sm border border-sand-200 px-3 py-1.5 text-sm disabled:opacity-40"
      :disabled="disabled || page <= 1"
      @click="emit('change', page - 1)"
    >
      ‹
    </button>
    <button
      v-for="p in pages"
      :key="p"
      type="button"
      class="min-w-9 rounded-sm px-3 py-1.5 text-sm"
      :class="p === page ? 'bg-charcoal text-cream' : 'border border-sand-200'"
      :aria-current="p === page ? 'page' : undefined"
      :disabled="disabled"
      @click="emit('change', p)"
    >
      {{ p }}
    </button>
    <button
      type="button"
      class="rounded-sm border border-sand-200 px-3 py-1.5 text-sm disabled:opacity-40"
      :disabled="disabled || page >= totalPages"
      @click="emit('change', page + 1)"
    >
      ›
    </button>
  </nav>
</template>
