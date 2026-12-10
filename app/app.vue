<script setup lang="ts">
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

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useHead({
  htmlAttrs: {
    lang: () => headLocale.value.lang,
    dir: () => headLocale.value.dir
  }
})
//#endregion
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
