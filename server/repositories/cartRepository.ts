/**
 * @description server/repositories/cartRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { cartItems, carts } from '../database/schema'
import { createId } from '../utils/id'

export const cartRepository = {
  async findByUser(userId: string) {
    const db = useDb()
    return db.query.carts.findFirst({
      where: eq(carts.userId, userId),
      with: { items: { with: { product: true } } }
    })
  },

  async findByGuestToken(guestToken: string) {
    const db = useDb()
    return db.query.carts.findFirst({
      where: eq(carts.guestToken, guestToken),
      with: { items: { with: { product: true } } }
    })
  },

  async getOrCreateForUser(userId: string) {
    const existing = await this.findByUser(userId)
    if (existing) return existing
    const db = useDb()
    const [cart] = await db
      .insert(carts)
      .values({ id: createId(), userId })
      .returning()
    if (!cart) throw new Error('Failed to create cart')
    return this.findByUser(userId)
  },

  async addItem(params: {
    cartId: string
    productId: string
    variantId?: string | null
    quantity: number
    unitPrice: number
  }) {
    const db = useDb()
    const existing = await db.query.cartItems.findFirst({
      where: and(
        eq(cartItems.cartId, params.cartId),
        eq(cartItems.productId, params.productId),
        params.variantId
          ? eq(cartItems.variantId, params.variantId)
          : eq(cartItems.productId, params.productId)
      )
    })

    if (existing) {
      const [row] = await db
        .update(cartItems)
        .set({ quantity: existing.quantity + params.quantity })
        .where(eq(cartItems.id, existing.id))
        .returning()
      return row
    }

    const [row] = await db
      .insert(cartItems)
      .values({
        id: createId(),
        cartId: params.cartId,
        productId: params.productId,
        variantId: params.variantId || null,
        quantity: params.quantity,
        unitPrice: params.unitPrice
      })
      .returning()
    return row
  },

  async updateQuantity(itemId: string, quantity: number) {
    const db = useDb()
    const [row] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, itemId))
      .returning()
    return row
  },

  async removeItem(itemId: string) {
    const db = useDb()
    const result = await db.delete(cartItems).where(eq(cartItems.id, itemId)).returning()
    return result.length > 0
  },

  async clear(cartId: string) {
    const db = useDb()
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId))
  }
}
