<script setup lang="ts">
import type { AppSkeletonProps } from '~/interfaces/ui'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
withDefaults(defineProps<AppSkeletonProps>(), { className: 'h-4 w-full' })
//#endregion
</script>

<template>
  <div :class="['animate-pulse rounded-sm bg-sand-200', className]" aria-hidden="true" />
</template>
