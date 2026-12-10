import { useAuthStore } from '~/stores/AuthStore'

export default defineNuxtPlugin(async () => {
  const authStore = useAuthStore()
  const authService = useAuthService()
  authStore.setLoading(true)
  try {
    const res = await authService.me()
    authStore.setUser(res.data)
  } catch {
    authStore.resetAuthData()
  } finally {
    authStore.setLoading(false)
    authStore.setHydrated(true)
  }
})
