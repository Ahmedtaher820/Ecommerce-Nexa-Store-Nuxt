<script setup lang="ts">
/**
 * @description app/components/shared/AppDialog.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppDialogProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<AppDialogProps>(), { size: 'md' })
//#endregion

/***************************************
 **** Section Emits Declaration ********
 **************************************/
//#region Emits
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const widthClass = computed(() => ({ sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' }[props.size]))
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
function close() {
  emit('update:modelValue', false)
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}
//#endregion

/***************************************
 **** Section Lifecycle Hooks  *********
 **************************************/
//#region Lifecycle Hooks
watch(
  () => props.modelValue,
  (open) => {
    if (!import.meta.client) return
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  }
)
onUnmounted(() => {
  if (import.meta.client) {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKey)
  }
})
//#endregion
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <button class="absolute inset-0 bg-charcoal/40" type="button" aria-label="Close dialog" @click="close" />
      <div
        class="relative max-h-[min(90vh,880px)] w-full overflow-y-auto rounded-sm bg-cream p-6 shadow-soft"
        :class="widthClass"
      >
        <div class="mb-4 flex items-start justify-between gap-4">
          <h2 v-if="title" class="font-display text-2xl">{{ title }}</h2>
          <button
            type="button"
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-charcoal/60 transition hover:bg-sand-100 hover:text-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
            aria-label="Close"
            @click="close"
          >
            <AppIcon name="close" :size="18" />
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
