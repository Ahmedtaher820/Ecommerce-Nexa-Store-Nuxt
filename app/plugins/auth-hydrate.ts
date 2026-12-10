import { useAuthStore } from '~/stores/AuthStore'
import type { AuthUser } from '~/interfaces/auth'

/**
 * @description Hydrate AuthStore from nuxt-auth-utils session (plain object for SSR payload safety)
 * @returns {Promise<void>}
 */
export default defineNuxtPlugin(async () => {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const authStore = useAuthStore()
  const { loggedIn, user, fetch: fetchSession } = useUserSession()
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Copy session user into a plain AuthUser for Pinia SSR serialization
   * @param {AuthUser | null | undefined} value
   * @returns {AuthUser | null}
   */
  function toPlainUser(value: AuthUser | null | undefined): AuthUser | null {
    if (!value?.id) return null
    return {
      id: String(value.id),
      email: String(value.email),
      fullName: String(value.fullName),
      role: value.role
    }
  }
  //#endregion

  authStore.setLoading(true)
  try {
    await fetchSession()
    if (loggedIn.value && user.value) {
      authStore.setUser(toPlainUser(user.value as AuthUser))
    } else if (import.meta.client) {
      // Guests get 200 `{ user: null }` — keeps the console clean
      try {
        const authService = useAuthService()
        const res = await authService.me()
        authStore.setUser(toPlainUser(res.data?.user ?? null))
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
