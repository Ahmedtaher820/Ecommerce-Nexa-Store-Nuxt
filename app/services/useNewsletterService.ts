import type { ApiSuccess } from '~/interfaces/api'

/**
 * @description Newsletter HTTP service
 * @returns {{ subscribe: Function }}
 */
export default function useNewsletterService() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const { API } = useApi()
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Subscribe an email to the newsletter
   * @param {{ email: string, locale?: 'en' | 'ar' }} body
   * @returns {Promise<ApiSuccess<{ id: string, email: string, locale: string }>>}
   */
  function subscribe(body: { email: string; locale?: 'en' | 'ar' }) {
    return API<ApiSuccess<{ id: string; email: string; locale: string }>>('/api/newsletter', {
      method: 'POST',
      body
    })
  }
  //#endregion

  return { subscribe }
}
