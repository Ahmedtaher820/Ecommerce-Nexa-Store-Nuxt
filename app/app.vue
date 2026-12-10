<script setup lang="ts">
/**
 * @description Root app shell with locale html attrs and page transitions
 * @returns {void}
 */
/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { locale, locales } = useI18n()
const headLocale = computed(() => {
  const current = locales.value.find((l) => l.code === locale.value)
  return {
    lang: locale.value,
    dir: (current && 'dir' in current ? current.dir : 'ltr') || 'ltr'
  }
})
//#endregion

useHead({
  htmlAttrs: {
    lang: () => headLocale.value.lang,
    dir: () => headLocale.value.dir
  }
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
