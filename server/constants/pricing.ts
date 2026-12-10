/**
 * @description Shared shipping and tax rates used by checkout and storefront summaries
 * @returns {void}
 */

export const SHIPPING_RATES = {
  standard: 15,
  express: 35
} as const

export type ShippingMethodKey = keyof typeof SHIPPING_RATES

/** VAT-style tax applied after discounts */
export const TAX_RATE = 0.15
