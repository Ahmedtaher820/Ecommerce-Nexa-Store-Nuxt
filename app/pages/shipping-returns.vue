<script setup lang="ts">
/**
 * @description Shipping & returns policy page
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
  title: () => `${t('pages.shippingTitle')} · Nexa`,
  description: () => t('pages.shippingIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-12">
    <div v-motion="fadeUp">
      <h1 class="heading-display text-4xl md:text-5xl">{{ t('pages.shippingTitle') }}</h1>
      <p class="mt-4 text-charcoal/70">{{ t('pages.shippingIntro') }}</p>
      <div class="mt-10 space-y-8 text-charcoal/75">
        <div>
          <h2 class="heading-display text-2xl text-charcoal">{{ t('pages.shippingSection') }}</h2>
          <p class="mt-3">{{ t('pages.shippingBody') }}</p>
        </div>
        <div>
          <h2 class="heading-display text-2xl text-charcoal">{{ t('pages.returnsSection') }}</h2>
          <p class="mt-3">{{ t('pages.returnsBody') }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
