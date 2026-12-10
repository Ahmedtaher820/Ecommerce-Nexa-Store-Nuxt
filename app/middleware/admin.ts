/**
 * @description app/middleware/admin.ts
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
 * @description Require an admin or super_admin session for the route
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

  const role = authStore.getUser?.role || (user.value as AuthUser | null)?.role
  if (role !== 'admin' && role !== 'super_admin') {
    return navigateTo('/')
  }
})
