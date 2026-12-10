<script setup lang="ts">
/**
 * @description FAQ page with bilingual accordion content
 * @returns {void}
 */

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const { fadeUp } = useMotionPresets()
const items = computed(() => [
  { q: t('pages.faq1q'), a: t('pages.faq1a') },
  { q: t('pages.faq2q'), a: t('pages.faq2a') },
  { q: t('pages.faq3q'), a: t('pages.faq3a') },
  { q: t('pages.faq4q'), a: t('pages.faq4a') },
  { q: t('pages.faq5q'), a: t('pages.faq5a') }
])
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useSeoMeta({
  title: () => `${t('pages.faqTitle')} · Nexa`,
  description: () => t('pages.faqIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-12">
    <div v-motion="fadeUp">
      <h1 class="heading-display text-4xl md:text-5xl">{{ t('pages.faqTitle') }}</h1>
      <p class="mt-4 text-charcoal/70">{{ t('pages.faqIntro') }}</p>
      <div class="mt-10 space-y-3">
        <details
          v-for="(item, index) in items"
          :key="index"
          class="rounded-sm border border-sand-200 bg-cream-50 p-4"
          data-testid="faq-item"
        >
          <summary class="cursor-pointer font-medium">{{ item.q }}</summary>
          <p class="mt-2 text-sm text-charcoal/70">{{ item.a }}</p>
        </details>
      </div>
    </div>
  </section>
</template>
