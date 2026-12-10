/**
 * @description server/services/cartService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { cartRepository } from '../repositories/cartRepository'
import { productsRepository } from '../repositories/productsRepository'
import type { CartAddInput } from '../validation/cart'
import { badRequest, notFound } from '../utils/errors'

export const cartService = {
  async getForUser(userId: string) {
    return cartRepository.getOrCreateForUser(userId)
  },

  async addItem(userId: string, input: CartAddInput) {
    const product = await productsRepository.findById(input.productId)
    if (!product || !product.isActive) throw notFound('Product not found')

    let unitPrice = product.price
    if (input.variantId) {
      const variant = product.variants.find((v) => v.id === input.variantId)
      if (!variant || !variant.isActive) throw notFound('Variant not found')
      if (variant.stock < input.quantity) throw badRequest('Insufficient stock')
      unitPrice = variant.priceOverride ?? product.price
    }

    const cart = await cartRepository.getOrCreateForUser(userId)
    if (!cart) throw badRequest('Could not load cart')

    await cartRepository.addItem({
      cartId: cart.id,
      productId: input.productId,
      variantId: input.variantId,
      quantity: input.quantity,
      unitPrice
    })

    return cartRepository.findByUser(userId)
  },

  async updateQuantity(userId: string, itemId: string, quantity: number) {
    const cart = await cartRepository.getOrCreateForUser(userId)
    if (!cart?.items.some((i) => i.id === itemId)) throw notFound('Cart item not found')
    await cartRepository.updateQuantity(itemId, quantity)
    return cartRepository.findByUser(userId)
  },

  async removeItem(userId: string, itemId: string) {
    const cart = await cartRepository.getOrCreateForUser(userId)
    if (!cart?.items.some((i) => i.id === itemId)) throw notFound('Cart item not found')
    await cartRepository.removeItem(itemId)
    return cartRepository.findByUser(userId)
  }
}
