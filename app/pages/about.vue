<script setup lang="ts">
/**
 * @description About Nexa — brand story and values (EN/AR)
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
  title: () => `${t('nav.about')} · Nexa`,
  description: () => t('pages.aboutIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-12">
    <div v-motion="fadeUp">
      <h1 class="heading-display text-4xl md:text-5xl">{{ t('nav.about') }}</h1>
      <p class="mt-6 text-lg text-charcoal/80">{{ t('pages.aboutIntro') }}</p>
      <div class="prose-nexa mt-10 space-y-6 text-charcoal/75">
        <p>{{ t('pages.aboutBody1') }}</p>
        <p>{{ t('pages.aboutBody2') }}</p>
        <h2 class="heading-display text-2xl text-charcoal">{{ t('pages.aboutValuesTitle') }}</h2>
        <ul class="list-disc space-y-2 ps-5">
          <li>{{ t('pages.aboutValue1') }}</li>
          <li>{{ t('pages.aboutValue2') }}</li>
          <li>{{ t('pages.aboutValue3') }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>
