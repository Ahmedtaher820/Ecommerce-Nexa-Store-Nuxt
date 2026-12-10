<script setup lang="ts">
import { useAuthStore } from '~/stores/AuthStore'

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
definePageMeta({
  middleware: ['guest'],
  layout: 'blank'
})
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()
const authService = useAuthService()
const email = ref('customer@nexa.local')
const password = ref('Customer123!')
const errorMessage = ref('')
const loading = ref(false)
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Submit login form
 * @returns {Promise<void>}
 */
async function onSubmit(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await authService.login({ email: email.value, password: password.value })
    authStore.setUser(res.data)
    await navigateTo(localePath('/'))
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : 'Login failed'
  } finally {
    loading.value = false
  }
}
//#endregion
</script>

<template>
  <section class="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
    <h1 class="heading-display text-4xl">{{ t('auth.login') }}</h1>
    <form class="mt-8 space-y-4" data-testid="login-form" @submit.prevent="onSubmit">
      <label class="block text-sm">
        <span>{{ t('auth.email') }}</span>
        <input
          v-model="email"
          data-testid="login-email"
          class="mt-1 w-full rounded-sm border border-sand-200 px-3 py-2"
          type="email"
          required
        >
      </label>
      <label class="block text-sm">
        <span>{{ t('auth.password') }}</span>
        <input
          v-model="password"
          data-testid="login-password"
          class="mt-1 w-full rounded-sm border border-sand-200 px-3 py-2"
          type="password"
          required
        >
      </label>
      <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
      <button class="btn-primary w-full" type="submit" data-testid="login-submit" :disabled="loading">
        {{ t('auth.login') }}
      </button>
    </form>
    <NuxtLink class="mt-4 text-sm underline" :to="localePath('/register')">{{ t('auth.register') }}</NuxtLink>
  </section>
</template>
