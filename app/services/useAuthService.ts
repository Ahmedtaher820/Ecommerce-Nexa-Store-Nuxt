/**
 * @description app/services/useAuthService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ApiSuccess, AuthUser, LoginFormData, RegisterFormData } from '~/interfaces/auth'

export default function useAuthService() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const { API } = useApi()
  const contextPath = '/api/auth'
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  function register(payload: RegisterFormData): Promise<ApiSuccess<AuthUser>> {
    return API(`${contextPath}/register`, { method: 'POST', body: payload })
  }

  function login(payload: LoginFormData): Promise<ApiSuccess<AuthUser>> {
    return API(`${contextPath}/login`, { method: 'POST', body: payload })
  }

  function logout(): Promise<ApiSuccess<{ success: boolean }>> {
    return API(`${contextPath}/logout`, { method: 'POST' })
  }

  function me(): Promise<ApiSuccess<{ user: AuthUser | null }>> {
    return API(`${contextPath}/me`)
  }
  //#endregion

  return { register, login, logout, me }
}
