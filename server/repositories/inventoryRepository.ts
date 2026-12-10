/**
 * @description Inventory rows and stock adjustment persistence
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { asc, eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { inventory, inventoryMovements, productVariants, products } from '../database/schema'
import { createId } from '../utils/id'

export const inventoryRepository = {
  /**
   * @description List inventory joined with variant/product display fields
   * @returns {Promise<Array<Record<string, unknown>>>}
   */
  async list() {
    const db = useDb()
    const rows = await db
      .select({
        id: inventory.id,
        variantId: inventory.variantId,
        quantity: inventory.quantity,
        lowStockThreshold: inventory.lowStockThreshold,
        updatedAt: inventory.updatedAt,
        sku: productVariants.sku,
        variantStock: productVariants.stock,
        productId: products.id,
        productNameEn: products.nameEn,
        productNameAr: products.nameAr
      })
      .from(inventory)
      .innerJoin(productVariants, eq(inventory.variantId, productVariants.id))
      .innerJoin(products, eq(productVariants.productId, products.id))
      .orderBy(asc(products.nameEn), asc(productVariants.sku))

    return rows
  },

  async findByVariantId(variantId: string) {
    const db = useDb()
    const [row] = await db.select().from(inventory).where(eq(inventory.variantId, variantId)).limit(1)
    return row || null
  },

  /**
   * @description Set absolute quantity and record movement delta
   * @param {string} variantId
   * @param {number} quantity
   * @param {string | undefined} note
   * @param {string | undefined} createdBy
   * @returns {Promise<{ inventory: typeof inventory.$inferSelect, movement: typeof inventoryMovements.$inferSelect }>}
   */
  async setQuantity(
    variantId: string,
    quantity: number,
    note?: string,
    createdBy?: string
  ) {
    const db = useDb()
    let inv = await this.findByVariantId(variantId)
    if (!inv) {
      const id = createId()
      await db.insert(inventory).values({
        id,
        variantId,
        quantity,
        lowStockThreshold: 5
      })
      inv = (await this.findByVariantId(variantId))!
    }

    const delta = quantity - inv.quantity
    await db
      .update(inventory)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(inventory.id, inv.id))
    await db
      .update(productVariants)
      .set({ stock: quantity })
      .where(eq(productVariants.id, variantId))

    const [movement] = await db
      .insert(inventoryMovements)
      .values({
        id: createId(),
        inventoryId: inv.id,
        variantId,
        delta,
        reason: 'adjustment',
        note: note || null,
        createdBy: createdBy || null
      })
      .returning()

    const updated = (await this.findByVariantId(variantId))!
    return { inventory: updated, movement: movement! }
  }
}
