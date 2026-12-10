<script setup lang="ts">
/**
 * @description Primary interactive button / link used across storefront and admin
 * @param {AppButtonProps} props - variant, size, loading, block, optional NuxtLink `to`
 * @returns {void}
 */
import type { AppButtonProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(defineProps<AppButtonProps>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  block: false
})
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const classes = computed(() => {
  const base =
    'inline-flex items-center justify-center rounded-sm font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan disabled:cursor-not-allowed disabled:opacity-50'
  const sizes = { sm: 'px-3 py-2 text-xs', md: 'px-6 py-3 text-sm', lg: 'px-8 py-3.5 text-base' }
  const variants = {
    primary: 'bg-charcoal text-cream hover:bg-charcoal-700',
    secondary: 'border border-charcoal text-charcoal hover:bg-charcoal hover:text-cream',
    ghost: 'text-charcoal hover:bg-sand-100',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  }
  return [base, sizes[props.size], variants[props.variant], props.block ? 'w-full' : ''].join(' ')
})
//#endregion
</script>

<template>
  <NuxtLink
    v-if="to"
    v-bind="$attrs"
    :to="to"
    :class="classes"
    :aria-disabled="disabled || loading"
  >
    <span
      v-if="loading"
      class="me-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-e-transparent"
    />
    <slot />
  </NuxtLink>
  <button
    v-else
    v-bind="$attrs"
    :type="type"
    :class="classes"
    :disabled="disabled || loading"
  >
    <span
      v-if="loading"
      class="me-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-e-transparent"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
