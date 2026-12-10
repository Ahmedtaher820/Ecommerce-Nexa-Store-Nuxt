import { defineStore } from 'pinia'
import type { AuthUser } from '~/interfaces/auth'

export const useAuthStore = defineStore('authStore', () => {
  /***************************************
   **** Section State Declaration ****
   **************************************/
  //#region State
  const user = ref<AuthUser | null>(null)
  const loading = ref<boolean>(false)
  const hydrated = ref<boolean>(false)
  //#endregion

  /***************************************
   **** Section Computed Getters ******
   **************************************/
  //#region Getters
  const getUser: ComputedRef<AuthUser | null> = computed(() => user.value)
  const isLoggedIn: ComputedRef<boolean> = computed(() => Boolean(user.value?.id))
  const isAdmin: ComputedRef<boolean> = computed(
    () => user.value?.role === 'admin' || user.value?.role === 'super_admin'
  )
  const isHydrated: ComputedRef<boolean> = computed(() => hydrated.value)
  const isLoading: ComputedRef<boolean> = computed(() => loading.value)
  //#endregion

  /***************************************
   **** Section Functions Declaration (Actions) ****
   **************************************/
  //#region Actions
  /**
   * @description Set current auth user
   * @param {AuthUser | null} payload
   * @returns {void}
   */
  function setUser(payload: AuthUser | null): void {
    user.value = payload
  }

  /**
   * @description Set loading flag
   * @param {boolean} value
   * @returns {void}
   */
  function setLoading(value: boolean): void {
    loading.value = value
  }

  /**
   * @description Mark store as hydrated from session
   * @param {boolean} value
   * @returns {void}
   */
  function setHydrated(value: boolean): void {
    hydrated.value = value
  }

  /**
   * @description Clear auth user
   * @returns {void}
   */
  function resetAuthData(): void {
    user.value = null
  }
  //#endregion

  return {
    getUser,
    isLoggedIn,
    isAdmin,
    isHydrated,
    isLoading,
    setUser,
    setLoading,
    setHydrated,
    resetAuthData
  }
})
