<script setup lang="ts">
/**
 * @description app/components/shared/AppDrawer.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppDrawerProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
withDefaults(defineProps<AppDrawerProps>(), { side: 'end' })
//#endregion

/***************************************
 **** Section Emits Declaration ********
 **************************************/
//#region Emits
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
function close() {
  emit('update:modelValue', false)
}
//#endregion
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <button class="absolute inset-0 bg-charcoal/40" type="button" aria-label="Close drawer" @click="close" />
      <aside
        class="absolute top-0 h-full w-full max-w-md bg-cream p-6 shadow-soft"
        :class="side === 'end' ? 'end-0' : 'start-0'"
      >
        <div class="mb-6 flex items-center justify-between">
          <h2 v-if="title" class="font-display text-2xl">{{ title }}</h2>
          <button type="button" aria-label="Close" @click="close">✕</button>
        </div>
        <slot />
      </aside>
    </div>
  </Teleport>
</template>
