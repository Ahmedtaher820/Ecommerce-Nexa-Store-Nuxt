<script setup lang="ts">
/**
 * @description Storefront header with promo bar, nav, and action icons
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
const wishlistCount = ref(0)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Toggle EN/AR locale
 * @returns {Promise<void>}
 */
async function switchLocale() {
  await setLocale(locale.value === 'en' ? 'ar' : 'en')
}

/**
 * @description Log out and return home
 * @returns {Promise<void>}
 */
async function logout() {
  const authService = useAuthService()
  await authService.logout()
  authStore.resetAuthData()
  cartStore.resetCartData()
  await navigateTo(localePath('/'))
}

/**
 * @description Refresh wishlist badge when authenticated
 * @returns {Promise<void>}
 */
async function refreshWishlistCount() {
  if (!authStore.isLoggedIn) {
    wishlistCount.value = 0
    return
  }
  try {
    const accountService = useAccountService()
    const res = await accountService.wishlist()
    wishlistCount.value = Array.isArray(res.data) ? res.data.length : 0
  } catch {
    wishlistCount.value = 0
  }
}
//#endregion

watch(
  () => authStore.isLoggedIn,
  () => {
    refreshWishlistCount()
  },
  { immediate: true }
)
</script>

<template>
  <div>
    <div class="bg-charcoal px-4 py-2 text-center text-xs tracking-wide text-cream">
      {{ t('promo.freeShipping') }}
    </div>
    <header class="sticky top-0 z-40 border-b border-sand-200 bg-cream/95 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:py-4">
        <div class="flex items-center gap-1 md:hidden">
          <button
            type="button"
            class="inline-flex h-11 w-11 items-center justify-center rounded-sm text-charcoal transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
            :aria-label="t('nav.menu')"
            data-testid="header-menu"
            @click="mobileOpen = true"
          >
            <AppIcon name="menu" :size="22" />
          </button>
          <button
            type="button"
            class="inline-flex h-11 items-center gap-1 rounded-sm px-2 text-xs uppercase tracking-widest text-charcoal transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
            :aria-label="t('nav.language')"
            data-testid="header-lang-mobile"
            @click="switchLocale"
          >
            <AppIcon name="globe" :size="18" />
            <span>{{ locale === 'en' ? 'AR' : 'EN' }}</span>
          </button>
        </div>

        <nav class="hidden items-center gap-6 text-sm md:flex">
          <NuxtLink
            class="inline-flex items-center gap-1 transition hover:text-tan"
            :to="localePath('/')"
          >
            {{ t('nav.home') }}
          </NuxtLink>
          <NuxtLink
            class="inline-flex items-center gap-1 transition hover:text-tan"
            :to="localePath('/shop')"
          >
            {{ t('nav.shop') }}
            <AppIcon name="chevron-down" :size="16" class-name="opacity-60" />
          </NuxtLink>
          <NuxtLink
            class="inline-flex items-center gap-1 transition hover:text-tan"
            :to="localePath('/collections')"
            data-testid="nav-collections"
          >
            {{ t('nav.collections') }}
            <AppIcon name="chevron-down" :size="16" class-name="opacity-60" />
          </NuxtLink>
          <NuxtLink
            class="inline-flex items-center gap-1 transition hover:text-tan"
            :to="localePath('/about')"
          >
            {{ t('nav.about') }}
          </NuxtLink>
          <NuxtLink
            class="inline-flex items-center gap-1 transition hover:text-tan"
            :to="localePath('/contact')"
          >
            {{ t('nav.contact') }}
          </NuxtLink>
        </nav>

        <NuxtLink
          :to="localePath('/')"
          class="font-display text-3xl font-semibold tracking-tight"
        >
          Nexa
        </NuxtLink>

        <div class="flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            class="hidden h-11 items-center gap-1 rounded-sm px-2 text-xs uppercase tracking-widest text-charcoal transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan md:inline-flex"
            :aria-label="t('nav.language')"
            data-testid="header-lang"
            @click="switchLocale"
          >
            <AppIcon name="globe" :size="18" />
            <span>{{ locale === 'en' ? 'AR' : 'EN' }}</span>
          </button>

          <div class="hidden md:block">
            <SearchSuggest />
          </div>

          <NuxtLink
            class="inline-flex h-11 w-11 items-center justify-center rounded-sm text-charcoal transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan md:hidden"
            :to="localePath('/search')"
            :aria-label="t('nav.search')"
            data-testid="header-search"
          >
            <AppIcon name="search" :size="22" />
          </NuxtLink>

          <NuxtLink
            class="inline-flex h-11 w-11 items-center justify-center rounded-sm text-charcoal transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
            :to="localePath(authStore.isLoggedIn ? '/account' : '/login')"
            :aria-label="t('nav.account')"
            data-testid="header-account"
          >
            <AppIcon name="user" :size="22" />
          </NuxtLink>

          <NuxtLink
            class="relative inline-flex h-11 w-11 items-center justify-center rounded-sm text-charcoal transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
            :to="localePath('/account/wishlist')"
            :aria-label="t('nav.wishlist')"
            data-testid="header-wishlist"
          >
            <AppIcon name="heart" :size="22" />
            <span
              v-if="wishlistCount"
              class="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-tan px-1 text-[10px] font-medium leading-none text-charcoal"
              data-testid="wishlist-badge"
            >
              {{ wishlistCount }}
            </span>
          </NuxtLink>

          <button
            type="button"
            class="relative inline-flex h-11 w-11 items-center justify-center rounded-sm text-charcoal transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tan"
            :aria-label="t('nav.cart')"
            data-testid="header-cart"
            @click="cartOpen = true"
          >
            <AppIcon name="bag" :size="22" />
            <span
              v-if="cartStore.getItemsCount"
              class="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-tan px-1 text-[10px] font-medium leading-none text-charcoal"
              data-testid="cart-badge"
            >
              {{ cartStore.getItemsCount }}
            </span>
          </button>

          <button
            v-if="authStore.isLoggedIn"
            type="button"
            class="ms-1 hidden text-xs uppercase tracking-widest text-charcoal/70 transition hover:text-charcoal md:inline"
            @click="logout"
          >
            {{ t('nav.logout') }}
          </button>
        </div>
      </div>
    </header>

    <AppDrawer v-model="mobileOpen" :title="'Nexa'" side="start">
      <nav class="space-y-4 text-sm" data-testid="mobile-nav">
        <NuxtLink class="block" :to="localePath('/')" @click="mobileOpen = false">{{ t('nav.home') }}</NuxtLink>
        <NuxtLink class="block" :to="localePath('/shop')" @click="mobileOpen = false">{{ t('nav.shop') }}</NuxtLink>
        <NuxtLink class="block" :to="localePath('/collections')" @click="mobileOpen = false">{{ t('nav.collections') }}</NuxtLink>
        <NuxtLink class="block" :to="localePath('/about')" @click="mobileOpen = false">{{ t('nav.about') }}</NuxtLink>
        <NuxtLink class="block" :to="localePath('/contact')" @click="mobileOpen = false">{{ t('nav.contact') }}</NuxtLink>
        <NuxtLink class="block" :to="localePath('/faq')" @click="mobileOpen = false">{{ t('footer.faq') }}</NuxtLink>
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
