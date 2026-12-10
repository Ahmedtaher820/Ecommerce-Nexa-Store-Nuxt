<script setup lang="ts">
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = defineProps<{ amount: number; currency?: string }>()
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { locale } = useI18n()
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const formatted = computed(() =>
  new Intl.NumberFormat(locale.value === 'ar' ? 'ar-SA' : 'en-US', {
    style: 'currency',
    currency: props.currency || 'USD'
  }).format(props.amount)
)
//#endregion
</script>

<template>
  <span>{{ formatted }}</span>
</template>
