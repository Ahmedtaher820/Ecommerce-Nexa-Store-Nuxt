/**
 * @description app/services/useAdminService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { ApiSuccess, PaginationMeta } from '~/interfaces/api'

export default function useAdminService() {
  const { API } = useApi()

  function overview() {
    return API<ApiSuccess<Record<string, unknown>>>('/api/admin/stats/overview')
  }

  function orders(query?: Record<string, string | number>) {
    return API<ApiSuccess<Record<string, unknown>[]> & { meta?: PaginationMeta }>(
      '/api/admin/orders',
      { query }
    )
  }

  function updateOrderStatus(id: string, status: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/orders/${id}/status`, {
      method: 'PUT',
      body: { status }
    })
  }

  function products(query?: Record<string, string | number | boolean>) {
    return API<ApiSuccess<Record<string, unknown>[]> & { meta?: PaginationMeta }>(
      '/api/admin/products',
      { query }
    )
  }

  function createProduct(body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>('/api/admin/products', {
      method: 'POST',
      body
    })
  }

  function updateProduct(id: string, body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/products/${id}`, {
      method: 'PUT',
      body
    })
  }

  function deleteProduct(id: string) {
    return API<ApiSuccess<{ success: boolean }>>(`/api/admin/products/${id}`, { method: 'DELETE' })
  }

  function categories() {
    return API<ApiSuccess<Record<string, unknown>[]>>('/api/admin/categories')
  }

  function createCategory(body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>('/api/admin/categories', {
      method: 'POST',
      body
    })
  }

  function updateCategory(id: string, body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/categories/${id}`, {
      method: 'PUT',
      body
    })
  }

  function deleteCategory(id: string) {
    return API<ApiSuccess<{ success: boolean }>>(`/api/admin/categories/${id}`, {
      method: 'DELETE'
    })
  }

  function customers(query?: Record<string, string | number>) {
    return API<ApiSuccess<Record<string, unknown>[]> & { meta?: PaginationMeta }>(
      '/api/admin/customers',
      { query }
    )
  }

  function reviews(query?: Record<string, string | number>) {
    return API<ApiSuccess<Record<string, unknown>[]> & { meta?: PaginationMeta }>('/api/reviews', {
      query
    })
  }

  function moderateReview(id: string, status: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/reviews/${id}/moderate`, {
      method: 'PUT',
      body: { status }
    })
  }

  function comments(query?: Record<string, string | number>) {
    return API<ApiSuccess<Record<string, unknown>[]> & { meta?: PaginationMeta }>(
      '/api/admin/comments',
      { query }
    )
  }

  function moderateComment(id: string, status: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/comments/${id}/moderate`, {
      method: 'PUT',
      body: { status }
    })
  }

  function coupons() {
    return API<ApiSuccess<Record<string, unknown>[]>>('/api/admin/coupons')
  }

  function createCoupon(body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>('/api/admin/coupons', {
      method: 'POST',
      body
    })
  }

  function updateCoupon(id: string, body: Record<string, unknown>) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/coupons/${id}`, {
      method: 'PUT',
      body
    })
  }

  function deleteCoupon(id: string) {
    return API<ApiSuccess<{ success: boolean }>>(`/api/admin/coupons/${id}`, { method: 'DELETE' })
  }

  function inventory() {
    return API<ApiSuccess<Record<string, unknown>[]>>('/api/admin/inventory')
  }

  function adjustInventory(variantId: string, quantity: number, note?: string) {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/inventory/${variantId}/adjust`, {
      method: 'PUT',
      body: { quantity, note }
    })
  }

  function reviewReports() {
    return API<ApiSuccess<Record<string, unknown>[]>>('/api/admin/review-reports')
  }

  function resolveReviewReport(id: string, status: 'resolved' | 'dismissed') {
    return API<ApiSuccess<Record<string, unknown>>>(`/api/admin/review-reports/${id}`, {
      method: 'PUT',
      body: { status }
    })
  }

  return {
    overview,
    orders,
    updateOrderStatus,
    products,
    createProduct,
    updateProduct,
    deleteProduct,
    categories,
    createCategory,
    updateCategory,
    deleteCategory,
    customers,
    reviews,
    moderateReview,
    comments,
    moderateComment,
    coupons,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    inventory,
    adjustInventory,
    reviewReports,
    resolveReviewReport
  }
}
