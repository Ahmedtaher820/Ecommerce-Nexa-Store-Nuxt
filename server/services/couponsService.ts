/**
 * @description server/services/couponsService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { couponsRepository } from '../repositories/couponsRepository'
import type { CouponCreateInput, CouponUpdateInput } from '../validation/coupon'
import { conflict, notFound } from '../utils/errors'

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
  }
}
