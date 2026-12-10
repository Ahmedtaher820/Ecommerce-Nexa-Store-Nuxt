<script setup lang="ts">
/**
 * @description app/components/shared/AppEmptyState.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppEmptyStateProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
defineProps<AppEmptyStateProps>()
//#endregion
</script>

<template>
  <div class="rounded-sm border border-dashed border-sand-200 bg-cream-50 px-6 py-12 text-center">
    <h3 class="font-display text-2xl text-charcoal">{{ title }}</h3>
    <p v-if="description" class="mt-2 text-sm text-charcoal/70">{{ description }}</p>
    <div class="mt-6"><slot /></div>
  </div>
</template>
