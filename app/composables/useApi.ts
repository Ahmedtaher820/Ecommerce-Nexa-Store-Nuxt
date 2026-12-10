/**
 * @description Shared $fetch client for same-origin /api calls
 */
export default function useApi() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const API = $fetch.create({
    credentials: 'include',
    retry: 0,
    onRequest({ options }) {
      const headers = new Headers(options.headers as HeadersInit)
      headers.set('Accept', 'application/json')
      options.headers = headers
    }
  })
  //#endregion

  return { API }
}
