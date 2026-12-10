/**
 * @description Coupon admin CRUD plus storefront validate/apply helpers
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { couponsRepository } from '../repositories/couponsRepository'
import type { CouponCreateInput, CouponUpdateInput } from '../validation/coupon'
import { badRequest, conflict, notFound } from '../utils/errors'

export type CouponDiscountResult = {
  code: string
  couponId: string
  type: 'percent' | 'fixed'
  value: number
  discountTotal: number
}

export const couponsService = {
  list() {
    return couponsRepository.list()
  },
  async create(input: CouponCreateInput) {
    const existing = await couponsRepository.findByCode(input.code)
    if (existing) throw conflict('Coupon code already exists')
    return couponsRepository.create(input)
  },
  async update(id: string, input: CouponUpdateInput) {
    if (input.code) {
      const existing = await couponsRepository.findByCode(input.code)
      if (existing && existing.id !== id) throw conflict('Coupon code already exists')
    }
    const updated = await couponsRepository.update(id, input)
    if (!updated) throw notFound('Coupon not found')
    return updated
  },
  async remove(id: string) {
    const ok = await couponsRepository.remove(id)
    if (!ok) throw notFound('Coupon not found')
    return { success: true }
  },

  /**
   * @description Validate a coupon against a cart subtotal and compute discount
   * @param {string} code
   * @param {number} subtotal
   * @returns {Promise<CouponDiscountResult>}
   */
  async validateAndCalculate(code: string, subtotal: number): Promise<CouponDiscountResult> {
    const coupon = await couponsRepository.findByCode(code.trim())
    if (!coupon || !coupon.isActive) throw badRequest('Invalid coupon code')
    const now = Date.now()
    if (coupon.startsAt && coupon.startsAt.getTime() > now) throw badRequest('Coupon is not active yet')
    if (coupon.endsAt && coupon.endsAt.getTime() < now) throw badRequest('Coupon has expired')
    if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
      throw badRequest('Coupon usage limit reached')
    }
    const min = coupon.minSubtotal ?? 0
    if (subtotal < min) throw badRequest(`Minimum subtotal for this coupon is ${min}`)

    let discountTotal =
      coupon.type === 'percent'
        ? Number(((subtotal * coupon.value) / 100).toFixed(2))
        : Number(coupon.value.toFixed(2))
    discountTotal = Math.min(discountTotal, subtotal)

    return {
      code: coupon.code,
      couponId: coupon.id,
      type: coupon.type,
      value: coupon.value,
      discountTotal
    }
  },

  incrementUsage(id: string) {
    return couponsRepository.incrementUsedCount(id)
  }
}
