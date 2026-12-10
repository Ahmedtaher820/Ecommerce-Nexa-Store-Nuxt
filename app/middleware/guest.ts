/**
 * @description app/middleware/guest.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { useAuthStore } from '~/stores/AuthStore'
import type { AuthUser } from '~/interfaces/auth'

export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuthStore()
  const { loggedIn, user } = useUserSession()

  if (!authStore.isLoggedIn && loggedIn.value && user.value) {
    authStore.setUser(user.value as AuthUser)
  }

  if (authStore.isLoggedIn || loggedIn.value) {
    return navigateTo('/')
  }
})
