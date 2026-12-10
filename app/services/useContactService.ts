import type { ApiSuccess } from '~/interfaces/api'

/**
 * @description Contact form HTTP service
 * @returns {{ submit: Function }}
 */
export default function useContactService() {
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
   * @description Submit a contact message
   * @param {{ name: string, email: string, subject: string, message: string, locale?: 'en' | 'ar' }} body
   * @returns {Promise<ApiSuccess<{ id: string, email: string }>>}
   */
  function submit(body: {
    name: string
    email: string
    subject: string
    message: string
    locale?: 'en' | 'ar'
  }) {
    return API<ApiSuccess<{ id: string; email: string }>>('/api/contact', {
      method: 'POST',
      body
    })
  }
  //#endregion

  return { submit }
}
