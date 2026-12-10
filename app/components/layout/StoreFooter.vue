<script setup lang="ts">
/**
 * @description Storefront footer with shop, help, and legal links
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

const shopLinks = computed(() => [
  { to: '/shop', label: t('nav.shop') },
  { to: '/collections', label: t('nav.collections') },
  { to: '/account', label: t('nav.account') }
])

const helpLinks = computed(() => [
  { to: '/contact', label: t('nav.contact') },
  { to: '/faq', label: t('footer.faq') },
  { to: '/shipping-returns', label: t('footer.shippingReturns') }
])

const companyLinks = computed(() => [
  { to: '/about', label: t('nav.about') },
  { to: '/privacy', label: t('footer.privacy') },
  { to: '/terms', label: t('footer.terms') }
])
//#endregion
</script>

<template>
  <footer class="mt-20 border-t border-sand-200 bg-cream px-4 py-12 text-sm text-charcoal/70" data-testid="store-footer">
    <div class="mx-auto grid max-w-6xl gap-8 md:grid-cols-4">
      <div class="md:col-span-1">
        <p class="font-display text-3xl text-charcoal">Nexa</p>
        <p class="mt-3 max-w-md">{{ t('footer.tagline') }}</p>
      </div>
      <div>
        <p class="mb-3 font-medium text-charcoal">{{ t('footer.shop') }}</p>
        <NuxtLink
          v-for="link in shopLinks"
          :key="link.to"
          class="mt-2 block hover:text-tan first:mt-0"
          :to="localePath(link.to)"
        >
          {{ link.label }}
        </NuxtLink>
      </div>
      <div>
        <p class="mb-3 font-medium text-charcoal">{{ t('footer.help') }}</p>
        <NuxtLink
          v-for="link in helpLinks"
          :key="link.to"
          class="mt-2 block hover:text-tan first:mt-0"
          :to="localePath(link.to)"
        >
          {{ link.label }}
        </NuxtLink>
      </div>
      <div>
        <p class="mb-3 font-medium text-charcoal">{{ t('footer.company') }}</p>
        <NuxtLink
          v-for="link in companyLinks"
          :key="link.to"
          class="mt-2 block hover:text-tan first:mt-0"
          :to="localePath(link.to)"
        >
          {{ link.label }}
        </NuxtLink>
      </div>
    </div>
    <p class="mx-auto mt-10 max-w-6xl text-xs">© {{ year }} Nexa. {{ t('footer.rights') }}</p>
  </footer>
</template>
