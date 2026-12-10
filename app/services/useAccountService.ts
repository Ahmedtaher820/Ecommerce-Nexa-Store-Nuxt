/**
 * @description app/services/useAccountService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ApiSuccess, PaginationMeta } from '~/interfaces/api'

export default function useAccountService() {
  const { API } = useApi()

  function addresses() {
    return API<ApiSuccess<Record<string, unknown>[]>>('/api/addresses')
  }

  function createAddress(body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>('/api/addresses', { method: 'POST', body })
  }

  function updateAddress(id: string, body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/addresses/${id}`, { method: 'PUT', body })
  }

  function deleteAddress(id: string) {
    return API<ApiSuccess<{ success: boolean }>>(`/api/addresses/${id}`, { method: 'DELETE' })
  }

  function wishlist() {
    return API<ApiSuccess<Record<string, unknown>[]>>('/api/wishlist')
  }

  function addWishlist(productId: string) {
    return API<ApiSuccess<Record<string, unknown>>>('/api/wishlist', {
      method: 'POST',
      body: { productId }
    })
  }

  function removeWishlist(productId: string) {
    return API<ApiSuccess<{ success: boolean }>>(`/api/wishlist/${productId}`, { method: 'DELETE' })
  }

  function moveWishlistToCart(productId: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/wishlist/${productId}/move-to-cart`, {
      method: 'POST'
    })
  }

  function reportReview(id: string, reason: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/reviews/${id}/report`, {
      method: 'POST',
      body: { reason }
    })
  }

  function reviewStats(productId: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/products/${productId}/review-stats`)
  }

  function reviews(query?: Record<string, string | number>) {
    return API<ApiSuccess<Record<string, unknown>[]> & { meta?: PaginationMeta }>('/api/reviews', {
      query
    })
  }

  function createReview(body: { productId: string; rating: number; title?: string; body: string }) {
    return API<ApiSuccess<Record<string, unknown>>>('/api/reviews', { method: 'POST', body })
  }

  function updateReview(id: string, body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/reviews/${id}`, { method: 'PUT', body })
  }

  function deleteReview(id: string) {
    return API<ApiSuccess<{ success: boolean }>>(`/api/reviews/${id}`, { method: 'DELETE' })
  }

  function createComment(reviewId: string, body: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/reviews/${reviewId}/comments`, {
      method: 'POST',
      body: { body }
    })
  }

  return {
    addresses,
    createAddress,
    updateAddress,
    deleteAddress,
    wishlist,
    addWishlist,
    removeWishlist,
    moveWishlistToCart,
    reviews,
    createReview,
    updateReview,
    deleteReview,
    createComment,
    reportReview,
    reviewStats
  }
}
