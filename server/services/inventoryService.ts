/**
 * @description Inventory listing and stock adjustments for admin
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { productVariants } from '../database/schema'
import { inventoryRepository } from '../repositories/inventoryRepository'
import { badRequest, notFound } from '../utils/errors'

export const inventoryService = {
  list() {
    return inventoryRepository.list()
  },

  /**
   * @description Adjust stock for a variant to an absolute quantity
   * @param {string} variantId
   * @param {number} quantity
   * @param {{ note?: string, userId?: string }} meta
   * @returns {Promise<unknown>}
   */
  async adjust(
    variantId: string,
    quantity: number,
    meta: { note?: string; userId?: string } = {}
  ) {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw badRequest('Quantity must be a non-negative integer')
    }

    const db = useDb()
    const [variant] = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .limit(1)
    if (!variant) throw notFound('Variant not found')

    return inventoryRepository.setQuantity(variantId, quantity, meta.note, meta.userId)
  }
}
