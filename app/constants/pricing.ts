/**
 * @description Client mirror of server shipping/tax rates for checkout summaries
 * @returns {void}
 */

export const SHIPPING_RATES = {
  standard: 15,
  express: 35
} as const

export type ShippingMethodKey = keyof typeof SHIPPING_RATES

export const TAX_RATE = 0.15
