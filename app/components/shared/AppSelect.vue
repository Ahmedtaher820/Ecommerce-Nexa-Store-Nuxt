<script setup lang="ts">
/**
 * @description app/components/shared/AppSelect.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppSelectProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<AppSelectProps>(), {
  modelValue: null,
  disabled: false
})
//#endregion

/***************************************
 **** Section Emits Declaration ********
 **************************************/
//#region Emits
const emit = defineEmits<{ 'update:modelValue': [string | number] }>()
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const selectId = computed(() => props.id || `select-${Math.random().toString(36).slice(2, 8)}`)
//#endregion
</script>

<template>
  <label class="block text-sm" :for="selectId">
    <span v-if="label" class="mb-1 block font-medium">{{ label }}</span>
    <select
      :id="selectId"
      class="w-full rounded-sm border border-sand-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-tan focus:ring-1 focus:ring-tan"
      :disabled="disabled"
      :value="modelValue ?? ''"
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="option in options" :key="String(option.value)" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <span v-if="error" class="mt-1 block text-xs text-red-600">{{ error }}</span>
  </label>
</template>
