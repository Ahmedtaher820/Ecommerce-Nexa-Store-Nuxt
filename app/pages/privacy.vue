<script setup lang="ts">
/**
 * @description Privacy policy page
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
  title: () => `${t('pages.privacyTitle')} · Nexa`,
  description: () => t('pages.privacyIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-12">
    <div v-motion="fadeUp">
      <h1 class="heading-display text-4xl md:text-5xl">{{ t('pages.privacyTitle') }}</h1>
      <p class="mt-4 text-charcoal/70">{{ t('pages.privacyIntro') }}</p>
      <div class="mt-10 space-y-6 text-charcoal/75">
        <p>{{ t('pages.privacyBody1') }}</p>
        <p>{{ t('pages.privacyBody2') }}</p>
        <p>{{ t('pages.privacyBody3') }}</p>
      </div>
    </div>
  </section>
</template>
