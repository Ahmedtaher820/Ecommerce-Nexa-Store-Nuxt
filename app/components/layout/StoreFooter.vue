<script setup lang="ts">
/**
 * @description app/components/layout/StoreFooter.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const year = new Date().getFullYear()
//#endregion
</script>

<template>
  <footer class="mt-20 border-t border-sand-200 bg-cream px-4 py-12 text-sm text-charcoal/70">
    <div class="mx-auto grid max-w-6xl gap-8 md:grid-cols-4">
      <div class="md:col-span-2">
        <p class="font-display text-3xl text-charcoal">Nexa</p>
        <p class="mt-3 max-w-md">{{ t('footer.tagline') }}</p>
      </div>
      <div>
        <p class="mb-3 font-medium text-charcoal">{{ t('footer.shop') }}</p>
        <NuxtLink class="block hover:text-tan" :to="localePath('/shop')">{{ t('nav.shop') }}</NuxtLink>
        <NuxtLink class="mt-2 block hover:text-tan" :to="localePath('/account')">{{ t('nav.account') }}</NuxtLink>
      </div>
      <div>
        <p class="mb-3 font-medium text-charcoal">{{ t('footer.help') }}</p>
        <p>{{ t('nav.contact') }}</p>
      </div>
    </div>
    <p class="mx-auto mt-10 max-w-6xl text-xs">© {{ year }} Nexa. {{ t('footer.rights') }}</p>
  </footer>
</template>
