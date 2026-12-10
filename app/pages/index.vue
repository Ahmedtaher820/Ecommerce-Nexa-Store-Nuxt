<script setup lang="ts">
/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useSeoMeta({
  title: () => 'Nexa Store',
  description: () => t('footer.tagline')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-20">
    <p class="text-xs uppercase tracking-[0.2em] text-tan">Nexa</p>
    <h1 class="heading-display mt-4 max-w-3xl text-5xl md:text-7xl">
      {{ t('home.heroTitle') }}
    </h1>
    <p class="mt-6 max-w-xl text-base text-charcoal/70">
      {{ t('home.backendReady') }}
    </p>
    <div class="mt-8 flex flex-wrap gap-3">
      <NuxtLink class="btn-primary" to="/shop">{{ t('home.heroCta') }}</NuxtLink>
      <NuxtLink class="btn-secondary" to="/login">{{ t('auth.login') }}</NuxtLink>
    </div>
  </section>
</template>
