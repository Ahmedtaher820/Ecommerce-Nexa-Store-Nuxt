<script setup lang="ts">
/**
 * @description app/pages/account/index.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
definePageMeta({ middleware: ['auth'] })
useSeoMeta({ robots: 'noindex, nofollow' })
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()
const links = computed(() => [
  { to: '/account/addresses', label: t('account.addresses') },
  { to: '/account/orders', label: t('account.orders') },
  { to: '/account/wishlist', label: t('account.wishlist') },
  { to: '/account/reviews', label: t('account.reviews') }
])
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('account.title') }}</h1>
    <p class="mt-3 text-charcoal/70">{{ authStore.getUser?.fullName }} · {{ authStore.getUser?.email }}</p>
    <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="localePath(link.to)"
        class="rounded-sm border border-sand-200 bg-cream-50 p-5 hover:border-tan"
      >
        {{ link.label }}
      </NuxtLink>
    </div>
  </section>
</template>
