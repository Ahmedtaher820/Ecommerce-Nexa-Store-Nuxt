/**
 * @description server/repositories/wishlistRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { wishlists } from '../database/schema'
import { createId } from '../utils/id'

export const wishlistRepository = {
  async listByUser(userId: string) {
    const db = useDb()
    return db.query.wishlists.findMany({
      where: eq(wishlists.userId, userId),
      with: { product: true }
    })
  },

  async has(userId: string, productId: string) {
    const db = useDb()
    const row = await db.query.wishlists.findFirst({
      where: and(eq(wishlists.userId, userId), eq(wishlists.productId, productId))
    })
    return Boolean(row)
  },

  async add(userId: string, productId: string) {
    const db = useDb()
    const existing = await this.has(userId, productId)
    if (existing) return { added: false }
    await db.insert(wishlists).values({
      id: createId(),
      userId,
      productId
    })
    return { added: true }
  },

  async remove(userId: string, productId: string) {
    const db = useDb()
    const result = await db
      .delete(wishlists)
      .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
      .returning()
    return result.length > 0
  },

  async toggle(userId: string, productId: string) {
    const exists = await this.has(userId, productId)
    if (exists) {
      await this.remove(userId, productId)
      return { wished: false }
    }
    await this.add(userId, productId)
    return { wished: true }
  }
}
