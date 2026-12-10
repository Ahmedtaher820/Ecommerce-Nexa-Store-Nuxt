/**
 * @description Storefront coupon validation service
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ApiSuccess } from '~/interfaces/api'

export default function useCouponService() {
  const { API } = useApi()

  /**
   * @description Preview a coupon discount for the given subtotal
   * @param {{ code: string, subtotal: number }} body
   * @returns {Promise<ApiSuccess<{ code: string, discountTotal: number, type: string, value: number }>>}
   */
  function validate(body: { code: string; subtotal: number }) {
    return API<
      ApiSuccess<{ code: string; discountTotal: number; type: string; value: number; couponId: string }>
    >('/api/coupons/validate', { method: 'POST', body })
  }

  return { validate }
}
