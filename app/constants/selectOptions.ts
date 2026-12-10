/**
 * @description Shared select / choice value catalogs (labels come from i18n in composables)
 * @returns {void}
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Values only — localized labels are composed in `useSelectOptions`.
//#endregion

export type ProductSortValue = 'newest' | 'price_asc' | 'price_desc' | 'rating' | 'popularity'
export type AvailabilityFilterValue = '' | 'in_stock' | 'out_of_stock'
export type MinRatingFilterValue = '' | '4' | '3' | '2'
export type ReviewSortValue = 'newest' | 'oldest' | 'rating_high' | 'rating_low'
export type CouponTypeValue = 'percent' | 'fixed'
export type OrderStatusValue =
  | 'pending'
  | 'confirmed'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'
export type PaymentMethodValue = 'simulated_card' | 'simulated_cod'
export type ShippingMethodValue = 'standard' | 'express'

export const PRODUCT_SORT_VALUES = [
  'newest',
  'price_asc',
  'price_desc',
  'rating',
  'popularity'
] as const satisfies readonly ProductSortValue[]

export const AVAILABILITY_FILTER_VALUES = [
  '',
  'in_stock',
  'out_of_stock'
] as const satisfies readonly AvailabilityFilterValue[]

export const MIN_RATING_FILTER_VALUES = ['', '4', '3', '2'] as const satisfies readonly MinRatingFilterValue[]

export const REVIEW_SORT_VALUES = [
  'newest',
  'oldest',
  'rating_high',
  'rating_low'
] as const satisfies readonly ReviewSortValue[]

export const RATING_STAR_VALUES = [5, 4, 3, 2, 1] as const

export const COUPON_TYPE_VALUES = ['percent', 'fixed'] as const satisfies readonly CouponTypeValue[]

export const ORDER_STATUS_VALUES = [
  'pending',
  'confirmed',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
] as const satisfies readonly OrderStatusValue[]

export const SHIPPING_METHOD_VALUES = [
  'standard',
  'express'
] as const satisfies readonly ShippingMethodValue[]

export const PAYMENT_METHOD_VALUES = [
  'simulated_card',
  'simulated_cod'
] as const satisfies readonly PaymentMethodValue[]
