<script setup lang="ts">
/**
 * @description app/components/layout/StoreHeader.vue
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
const { t, locale, setLocale } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()
const cartStore = useCartStore()
const mobileOpen = ref(false)
const cartOpen = ref(false)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
async function switchLocale() {
  await setLocale(locale.value === 'en' ? 'ar' : 'en')
}

async function logout() {
  const authService = useAuthService()
  await authService.logout()
  authStore.resetAuthData()
  cartStore.resetCartData()
  await navigateTo(localePath('/'))
}
//#endregion
</script>

<template>
  <div>
    <div class="bg-charcoal px-4 py-2 text-center text-xs tracking-wide text-cream">
      {{ t('promo.freeShipping') }}
    </div>
    <header class="sticky top-0 z-40 border-b border-sand-200 bg-cream/95 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <div class="flex items-center gap-3 md:hidden">
          <button type="button" class="text-sm" aria-label="Menu" @click="mobileOpen = true">☰</button>
          <button type="button" class="text-xs uppercase tracking-widest" @click="switchLocale">
            {{ locale === 'en' ? 'AR' : 'EN' }}
          </button>
        </div>

        <nav class="hidden items-center gap-6 text-sm md:flex">
          <NuxtLink :to="localePath('/')">{{ t('nav.home') }}</NuxtLink>
          <NuxtLink :to="localePath('/shop')">{{ t('nav.shop') }}</NuxtLink>
          <NuxtLink :to="localePath('/shop')">{{ t('nav.collections') }}</NuxtLink>
        </nav>

        <NuxtLink :to="localePath('/')" class="font-display text-3xl font-semibold tracking-tight">
          Nexa
        </NuxtLink>

        <div class="flex items-center gap-4 text-sm">
          <button type="button" class="hidden text-xs uppercase tracking-widest md:inline" @click="switchLocale">
            {{ locale === 'en' ? 'AR' : 'EN' }}
          </button>
          <SearchSuggest />
          <NuxtLink class="md:hidden" :to="localePath('/search')" :aria-label="t('nav.search')">⌕</NuxtLink>
          <NuxtLink :to="localePath(authStore.isLoggedIn ? '/account' : '/login')" :aria-label="t('nav.account')">
            ○
          </NuxtLink>
          <NuxtLink :to="localePath('/account/wishlist')" :aria-label="t('nav.wishlist')">♡</NuxtLink>
          <button type="button" class="relative" :aria-label="t('nav.cart')" @click="cartOpen = true">
            □
            <span
              v-if="cartStore.getItemsCount"
              class="absolute -end-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-tan px-1 text-[10px] text-charcoal"
            >
              {{ cartStore.getItemsCount }}
            </span>
          </button>
          <button
            v-if="authStore.isLoggedIn"
            type="button"
            class="hidden text-xs md:inline"
            @click="logout"
          >
            {{ t('nav.logout') }}
          </button>
        </div>
      </div>
    </header>

    <AppDrawer v-model="mobileOpen" :title="'Nexa'" side="start">
      <nav class="space-y-4 text-sm">
        <NuxtLink class="block" :to="localePath('/')" @click="mobileOpen = false">{{ t('nav.home') }}</NuxtLink>
        <NuxtLink class="block" :to="localePath('/shop')" @click="mobileOpen = false">{{ t('nav.shop') }}</NuxtLink>
        <NuxtLink class="block" :to="localePath('/account')" @click="mobileOpen = false">{{ t('nav.account') }}</NuxtLink>
        <NuxtLink
          v-if="authStore.isAdmin"
          class="block"
          :to="localePath('/admin')"
          @click="mobileOpen = false"
        >
          {{ t('nav.admin') }}
        </NuxtLink>
      </nav>
    </AppDrawer>

    <CartDrawer v-model="cartOpen" />
  </div>
</template>
