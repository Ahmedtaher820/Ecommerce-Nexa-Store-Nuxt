/**
 * @description app/services/useOrderService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ApiSuccess, PaginationMeta } from '~/interfaces/api'

export interface CheckoutBody {
  addressId?: string
  shippingAddress?: Record<string, unknown>
  shippingMethod?: 'standard' | 'express'
  paymentMethod?: 'simulated_card' | 'simulated_cod'
  couponCode?: string
  notes?: string
}

export default function useOrderService() {
  const { API } = useApi()

  function checkout(body: CheckoutBody) {
    return API<ApiSuccess<Record<string, unknown>>>('/api/orders', { method: 'POST', body })
  }

  function mine(query?: Record<string, string | number>) {
    return API<ApiSuccess<Record<string, unknown>[]> & { meta?: PaginationMeta }>('/api/orders', {
      query
    })
  }

  function byId(id: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/orders/${id}`)
  }

  return { checkout, mine, byId }
}
