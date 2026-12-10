<script setup lang="ts">
import { useAuthStore } from '~/stores/AuthStore'

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
definePageMeta({
  middleware: ['auth']
})
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const authStore = useAuthStore()
const authService = useAuthService()
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Log out current user
 * @returns {Promise<void>}
 */
async function onLogout(): Promise<void> {
  await authService.logout()
  authStore.resetAuthData()
  await navigateTo('/login')
}
//#endregion
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-12">
    <h1 class="heading-display text-4xl">{{ t('nav.account') }}</h1>
    <div v-if="authStore.getUser" class="mt-6 rounded-sm border border-sand-200 bg-white/40 p-6">
      <p class="font-medium">{{ authStore.getUser.fullName }}</p>
      <p class="text-sm text-charcoal/70">{{ authStore.getUser.email }}</p>
      <p class="mt-2 text-xs uppercase tracking-widest text-tan">{{ authStore.getUser.role }}</p>
      <button class="btn-secondary mt-6" type="button" @click="onLogout">
        {{ t('auth.logout') }}
      </button>
    </div>
  </section>
</template>
