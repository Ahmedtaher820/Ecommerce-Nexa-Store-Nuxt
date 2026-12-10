<script setup lang="ts">
/**
 * @description Terms of use page
 * @returns {void}
 */

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const { fadeUp } = useMotionPresets()
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useSeoMeta({
  title: () => `${t('pages.termsTitle')} · Nexa`,
  description: () => t('pages.termsIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-12">
    <div v-motion="fadeUp">
      <h1 class="heading-display text-4xl md:text-5xl">{{ t('pages.termsTitle') }}</h1>
      <p class="mt-4 text-charcoal/70">{{ t('pages.termsIntro') }}</p>
      <div class="mt-10 space-y-6 text-charcoal/75">
        <p>{{ t('pages.termsBody1') }}</p>
        <p>{{ t('pages.termsBody2') }}</p>
        <p>{{ t('pages.termsBody3') }}</p>
      </div>
    </div>
  </section>
</template>
