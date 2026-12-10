/**
 * @description Authenticated cart operations with stock checks and live pricing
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

function resolveUnitPrice(
  product: NonNullable<Awaited<ReturnType<typeof productsRepository.findById>>>,
  variantId?: string | null
) {
  if (variantId) {
    const variant = product.variants.find((v) => v.id === variantId)
    if (!variant || !variant.isActive) throw notFound('Variant not found')
    return { variant, unitPrice: variant.priceOverride ?? product.price }
  }
  return { variant: null, unitPrice: product.price }
}

function assertStock(
  product: NonNullable<Awaited<ReturnType<typeof productsRepository.findById>>>,
  variantId: string | null | undefined,
  quantity: number
) {
  if (variantId) {
    const variant = product.variants.find((v) => v.id === variantId)
    if (!variant || !variant.isActive) throw notFound('Variant not found')
    if (variant.stock < quantity) throw badRequest('Insufficient stock')
    return
  }
  if (product.variants.length) {
    const total = product.variants.reduce((sum, v) => sum + (v.isActive ? v.stock : 0), 0)
    if (total < quantity) throw badRequest('Insufficient stock')
  }
}

export const cartService = {
  async getForUser(userId: string) {
    return cartRepository.getOrCreateForUser(userId)
  },

  async addItem(userId: string, input: CartAddInput) {
    const product = await productsRepository.findById(input.productId)
    if (!product || !product.isActive) throw notFound('Product not found')

    assertStock(product, input.variantId, input.quantity)
    const { unitPrice } = resolveUnitPrice(product, input.variantId)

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
    const item = cart?.items.find((i) => i.id === itemId)
    if (!item) throw notFound('Cart item not found')

    const product = await productsRepository.findById(item.productId)
    if (!product || !product.isActive) throw notFound('Product not found')
    assertStock(product, item.variantId, quantity)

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
