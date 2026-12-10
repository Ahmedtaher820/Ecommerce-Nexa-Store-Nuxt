<script setup lang="ts">
/**
 * @description app/components/shared/AppInput.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppInputProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<AppInputProps>(), {
  type: 'text',
  modelValue: '',
  disabled: false,
  required: false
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
const inputId = computed(() => props.id || `input-${Math.random().toString(36).slice(2, 8)}`)
//#endregion
</script>

<template>
  <label class="block text-sm" :for="inputId">
    <span v-if="label" class="mb-1 block font-medium text-charcoal">{{ label }}</span>
    <input
      :id="inputId"
      :value="modelValue"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :autocomplete="autocomplete"
      class="w-full rounded-sm border border-sand-200 bg-white px-3 py-2.5 text-sm text-charcoal outline-none transition focus:border-tan focus:ring-1 focus:ring-tan disabled:bg-sand-100"
      :aria-invalid="Boolean(error)"
      :aria-describedby="error ? inputId + '-error' : undefined"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
    <span v-if="error" :id="inputId + '-error'" class="mt-1 block text-xs text-red-600">{{ error }}</span>
  </label>
</template>
