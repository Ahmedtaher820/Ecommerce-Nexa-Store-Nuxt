import type { ApiSuccess } from '~/interfaces/api'

export interface CartApiItem {
  id: string
  quantity: number
  unitPrice: number
  lineTotal?: number
  productId?: string
  product?: {
    id: string
    slug: string
    nameEn: string
    nameAr: string
    price: number
    images?: Array<{ url: string; isPrimary: boolean }>
  }
  variant?: {
    id: string
    colorEn?: string | null
    colorAr?: string | null
    size?: string | null
  } | null
}

export interface CartApiPayload {
  id: string
  items: CartApiItem[]
  subtotal?: number
  itemCount?: number
}

/**
 * @description Cart HTTP service for authenticated cart persistence
 * @returns {{ get: Function, add: Function, update: Function, remove: Function }}
 */
export default function useCartService() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const { API } = useApi()
  const contextPath = '/api/cart'
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Fetch the current user cart
   * @returns {Promise<ApiSuccess<CartApiPayload>>}
   */
  function get() {
    return API<ApiSuccess<CartApiPayload>>(contextPath)
  }

  /**
   * @description Add a line item to the cart
   * @param {{ productId: string, variantId?: string | null, quantity: number }} body
   * @returns {Promise<ApiSuccess<CartApiPayload>>}
   */
  function add(body: { productId: string; variantId?: string | null; quantity: number }) {
    return API<ApiSuccess<CartApiPayload>>(`${contextPath}/items`, { method: 'POST', body })
  }

  /**
   * @description Update quantity for a cart line
   * @param {string} itemId
   * @param {number} quantity
   * @returns {Promise<ApiSuccess<CartApiPayload>>}
   */
  function update(itemId: string, quantity: number) {
    return API<ApiSuccess<CartApiPayload>>(`${contextPath}/items/${itemId}`, {
      method: 'PUT',
      body: { quantity }
    })
  }

  /**
   * @description Remove a cart line
   * @param {string} itemId
   * @returns {Promise<ApiSuccess<CartApiPayload>>}
   */
  function remove(itemId: string) {
    return API<ApiSuccess<CartApiPayload>>(`${contextPath}/items/${itemId}`, { method: 'DELETE' })
  }
  //#endregion

  return { get, add, update, remove }
}
