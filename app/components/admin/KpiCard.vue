<script setup lang="ts">
/**
 * @description app/components/admin/KpiCard.vue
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
defineProps<{ label: string; value: string; hint?: string }>()
//#endregion
</script>

<template>
  <div class="rounded-sm border border-admin-border bg-admin-sidebar p-5">
    <p class="text-xs uppercase tracking-widest text-cream/50">{{ label }}</p>
    <p class="mt-3 font-display text-3xl text-cream">{{ value }}</p>
    <p v-if="hint" class="mt-2 text-xs text-tan">{{ hint }}</p>
  </div>
</template>
