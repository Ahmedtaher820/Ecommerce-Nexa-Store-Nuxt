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

export default function useCartService() {
  const { API } = useApi()
  const contextPath = '/api/cart'

  function get() {
    return API<ApiSuccess<CartApiPayload>>(contextPath)
  }

  function add(body: { productId: string; variantId?: string | null; quantity: number }) {
    return API<ApiSuccess<CartApiPayload>>(`${contextPath}/items`, { method: 'POST', body })
  }

  function update(itemId: string, quantity: number) {
    return API<ApiSuccess<CartApiPayload>>(`${contextPath}/items/${itemId}`, {
      method: 'PUT',
      body: { quantity }
    })
  }

  function remove(itemId: string) {
    return API<ApiSuccess<CartApiPayload>>(`${contextPath}/items/${itemId}`, { method: 'DELETE' })
  }

  return { get, add, update, remove }
}
