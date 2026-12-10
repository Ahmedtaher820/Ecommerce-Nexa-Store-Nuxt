import { useAuthStore } from '~/stores/AuthStore'
import type { AuthUser } from '~/interfaces/auth'

export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuthStore()
  const { loggedIn, user } = useUserSession()

  if (!authStore.isLoggedIn && loggedIn.value && user.value) {
    authStore.setUser(user.value as AuthUser)
  }

  if (!authStore.isLoggedIn && !loggedIn.value) {
    return navigateTo('/login')
  }

  const role = authStore.getUser?.role || (user.value as AuthUser | null)?.role
  if (role !== 'admin' && role !== 'super_admin') {
    return navigateTo('/')
  }
})
