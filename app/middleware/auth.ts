/**
 * @description app/middleware/auth.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { useAuthStore } from '~/stores/AuthStore'
import type { AuthUser } from '~/interfaces/auth'

/**
 * @description Require an authenticated session for the route
 * @returns {void | ReturnType<typeof navigateTo>}
 */
export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuthStore()
  const { loggedIn, user } = useUserSession()

  if (!authStore.isLoggedIn && loggedIn.value && user.value) {
    const value = user.value as AuthUser
    authStore.setUser({
      id: String(value.id),
      email: String(value.email),
      fullName: String(value.fullName),
      role: value.role
    })
  }

  if (!authStore.isLoggedIn && !loggedIn.value) {
    return navigateTo('/login')
  }
})
