/**
 * @description server/services/wishlistService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { wishlistRepository } from '../repositories/wishlistRepository'
import { productsRepository } from '../repositories/productsRepository'
import { notFound } from '../utils/errors'

export const wishlistService = {
  async list(userId: string) {
    return wishlistRepository.listByUser(userId)
  },

  async toggle(userId: string, productId: string) {
    const product = await productsRepository.findById(productId)
    if (!product || !product.isActive) throw notFound('Product not found')
    return wishlistRepository.toggle(userId, productId)
  },

  async remove(userId: string, productId: string) {
    const ok = await wishlistRepository.remove(userId, productId)
    if (!ok) throw notFound('Wishlist item not found')
    return { success: true }
  }
}
