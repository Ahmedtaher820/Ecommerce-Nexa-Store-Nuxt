<script setup lang="ts">
/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t, locale, setLocale } = useI18n()
const switchLocale = async () => {
  const next = locale.value === 'en' ? 'ar' : 'en'
  await setLocale(next)
}
//#endregion
</script>

<template>
  <div class="min-h-screen bg-cream text-charcoal">
    <div class="bg-charcoal px-4 py-2 text-center text-xs tracking-wide text-cream">
      {{ t('promo.freeShipping') }}
    </div>
    <header class="border-b border-sand-200 bg-cream/90 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <button class="text-xs font-medium uppercase tracking-widest" type="button" @click="switchLocale">
          {{ locale === 'en' ? 'AR' : 'EN' }}
        </button>
        <NuxtLink to="/" class="font-display text-2xl font-semibold tracking-tight">
          Nexa
        </NuxtLink>
        <nav class="hidden items-center gap-6 text-sm md:flex">
          <NuxtLink to="/">{{ t('nav.home') }}</NuxtLink>
          <NuxtLink to="/shop">{{ t('nav.shop') }}</NuxtLink>
          <NuxtLink to="/account">{{ t('nav.account') }}</NuxtLink>
          <NuxtLink to="/admin">{{ t('nav.admin') }}</NuxtLink>
        </nav>
      </div>
    </header>
    <main>
      <slot />
    </main>
    <footer class="mt-16 border-t border-sand-200 bg-cream px-4 py-10 text-sm text-charcoal/70">
      <div class="mx-auto max-w-6xl">
        <p class="font-display text-xl text-charcoal">Nexa</p>
        <p class="mt-2">{{ t('footer.tagline') }}</p>
      </div>
    </footer>
  </div>
</template>
