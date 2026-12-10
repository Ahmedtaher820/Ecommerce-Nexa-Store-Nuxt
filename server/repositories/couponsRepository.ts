/**
 * @description server/repositories/couponsRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { asc, eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { coupons } from '../database/schema'
import { createId } from '../utils/id'
import type { CouponCreateInput, CouponUpdateInput } from '../validation/coupon'

export const couponsRepository = {
  async list() {
    const db = useDb()
    return db.select().from(coupons).orderBy(asc(coupons.code))
  },
  async findByCode(code: string) {
    const db = useDb()
    const [row] = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase())).limit(1)
    return row || null
  },
  async create(input: CouponCreateInput) {
    const db = useDb()
    const id = createId()
    await db.insert(coupons).values({
      id,
      code: input.code.toUpperCase(),
      type: input.type,
      value: input.value,
      minSubtotal: input.minSubtotal ?? 0,
      usageLimit: input.usageLimit ?? null,
      isActive: input.isActive ?? true
    })
    const [row] = await db.select().from(coupons).where(eq(coupons.id, id)).limit(1)
    return row!
  },
  async update(id: string, input: CouponUpdateInput) {
    const db = useDb()
    const patch: Partial<typeof coupons.$inferInsert> = { ...input }
    if (typeof input.code === 'string') patch.code = input.code.toUpperCase()
    await db.update(coupons).set(patch).where(eq(coupons.id, id))
    const [row] = await db.select().from(coupons).where(eq(coupons.id, id)).limit(1)
    return row || null
  },
  async remove(id: string) {
    const db = useDb()
    await db.delete(coupons).where(eq(coupons.id, id))
    return true
  },

  /**
   * @description Increment coupon usage after a successful checkout
   * @param {string} id
   * @returns {Promise<void>}
   */
  async incrementUsedCount(id: string): Promise<void> {
    const db = useDb()
    const [row] = await db.select().from(coupons).where(eq(coupons.id, id)).limit(1)
    if (!row) return
    await db
      .update(coupons)
      .set({ usedCount: (row.usedCount || 0) + 1 })
      .where(eq(coupons.id, id))
  }
}
