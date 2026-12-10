import { useAuthStore } from '~/stores/AuthStore'
import type { AuthUser } from '~/interfaces/auth'

export default defineNuxtPlugin(async () => {
  const authStore = useAuthStore()
  const { loggedIn, user, fetch: fetchSession } = useUserSession()

  authStore.setLoading(true)
  try {
    await fetchSession()
    if (loggedIn.value && user.value) {
      authStore.setUser(user.value as AuthUser)
    } else if (import.meta.client) {
      // Fallback to /api/auth/me for cookie-only recovery on client
      try {
        const authService = useAuthService()
        const res = await authService.me()
        authStore.setUser(res.data)
      } catch {
        authStore.resetAuthData()
      }
    } else {
      authStore.resetAuthData()
    }
  } catch {
    authStore.resetAuthData()
  } finally {
    authStore.setLoading(false)
    authStore.setHydrated(true)
  }
})
