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
const switchLocalePath = useSwitchLocalePath()
const config = useRuntimeConfig()
const siteUrl = computed(() => String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, ''))
const headLocale = computed(() => {
  const current = locales.value.find((l) => l.code === locale.value)
  return {
    lang: locale.value,
    dir: (current && 'dir' in current ? current.dir : 'ltr') || 'ltr'
  }
})
//#endregion

useHead(() => ({
  htmlAttrs: {
    lang: headLocale.value.lang,
    dir: headLocale.value.dir
  },
  link: [
    {
      rel: 'alternate',
      hreflang: 'en',
      href: `${siteUrl.value}${switchLocalePath('en') || '/'}`
    },
    {
      rel: 'alternate',
      hreflang: 'ar',
      href: `${siteUrl.value}${switchLocalePath('ar')}`
    },
    {
      rel: 'alternate',
      hreflang: 'x-default',
      href: `${siteUrl.value}${switchLocalePath('en') || '/'}`
    }
  ]
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
