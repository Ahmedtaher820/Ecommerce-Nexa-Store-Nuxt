/**
 * @description Order listing and checkout with server-side pricing, coupon, and inventory checks
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { eq } from 'drizzle-orm'
import { ordersRepository } from '../repositories/ordersRepository'
import { cartRepository } from '../repositories/cartRepository'
import { addressesRepository } from '../repositories/addressesRepository'
import { productsRepository } from '../repositories/productsRepository'
import { couponsService } from './couponsService'
import { SHIPPING_RATES, TAX_RATE } from '../constants/pricing'
import { useDb } from '../database/client'
import { inventory, inventoryMovements, productVariants } from '../database/schema'
import { createId } from '../utils/id'
import type { CheckoutInput, OrderListQuery } from '../validation/order'
import { badRequest, notFound } from '../utils/errors'

/**
 * @description Decrement variant stock and inventory for a sale
 * @param {string} variantId
 * @param {number} quantity
 * @returns {Promise<void>}
 */
async function decrementVariantStock(variantId: string, quantity: number): Promise<void> {
  const db = useDb()
  const [variant] = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.id, variantId))
    .limit(1)
  if (!variant) throw badRequest('Variant not found for stock decrement')
  if (variant.stock < quantity) throw badRequest('Insufficient stock')

  await db
    .update(productVariants)
    .set({ stock: variant.stock - quantity })
    .where(eq(productVariants.id, variantId))

  const [inv] = await db.select().from(inventory).where(eq(inventory.variantId, variantId)).limit(1)
  if (inv) {
    await db
      .update(inventory)
      .set({ quantity: Math.max(0, inv.quantity - quantity), updatedAt: new Date() })
      .where(eq(inventory.id, inv.id))
    await db.insert(inventoryMovements).values({
      id: createId(),
      inventoryId: inv.id,
      variantId,
      delta: -quantity,
      reason: 'sale',
      note: 'Checkout sale'
    })
  }
}

export const ordersService = {
  async listForUser(userId: string, query: OrderListQuery) {
    return ordersRepository.list(query, userId)
  },

  async listAll(query: OrderListQuery) {
    return ordersRepository.list(query)
  },

  async getForUser(userId: string, orderId: string) {
    const order = await ordersRepository.findById(orderId, userId)
    if (!order) throw notFound('Order not found')
    return order
  },

  async getById(orderId: string) {
    const order = await ordersRepository.findById(orderId)
    if (!order) throw notFound('Order not found')
    return order
  },

  async checkout(userId: string, input: CheckoutInput) {
    const cart = await cartRepository.getOrCreateForUser(userId)
    if (!cart || cart.items.length === 0) throw badRequest('Cart is empty')

    let shippingAddressJson: string
    if (input.addressId) {
      const address = await addressesRepository.findById(input.addressId, userId)
      if (!address) throw notFound('Address not found')
      shippingAddressJson = JSON.stringify(address)
    } else if (input.shippingAddress) {
      shippingAddressJson = JSON.stringify(input.shippingAddress)
    } else {
      throw badRequest('Shipping address required')
    }

    const pricedItems: Array<{
      productId: string
      variantId: string | null
      productNameEn: string
      productNameAr: string
      sku: string | null
      quantity: number
      unitPrice: number
      lineTotal: number
    }> = []

    for (const item of cart.items) {
      const product = await productsRepository.findById(item.productId)
      if (!product || !product.isActive) throw badRequest('A product in your cart is unavailable')

      let unitPrice = product.price
      let sku: string | null = null
      if (item.variantId) {
        const variant = product.variants.find((v) => v.id === item.variantId)
        if (!variant || !variant.isActive) throw badRequest('A selected variant is unavailable')
        if (variant.stock < item.quantity) throw badRequest(`Insufficient stock for ${product.nameEn}`)
        unitPrice = variant.priceOverride ?? product.price
        sku = variant.sku
      } else if (product.variants.length) {
        const total = product.variants.reduce((sum, v) => sum + (v.isActive ? v.stock : 0), 0)
        if (total < item.quantity) throw badRequest(`Insufficient stock for ${product.nameEn}`)
      }

      pricedItems.push({
        productId: item.productId,
        variantId: item.variantId || null,
        productNameEn: product.nameEn,
        productNameAr: product.nameAr,
        sku,
        quantity: item.quantity,
        unitPrice,
        lineTotal: Number((unitPrice * item.quantity).toFixed(2))
      })
    }

    const subtotal = Number(
      pricedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
    )

    let discountTotal = 0
    let couponId: string | null = null
    if (input.couponCode) {
      const discount = await couponsService.validateAndCalculate(input.couponCode, subtotal)
      discountTotal = discount.discountTotal
      couponId = discount.couponId
    }

    const shippingTotal = SHIPPING_RATES[input.shippingMethod]
    const taxable = Math.max(0, subtotal - discountTotal)
    const taxTotal = Number((taxable * TAX_RATE).toFixed(2))
    const grandTotal = Number((taxable + shippingTotal + taxTotal).toFixed(2))

    for (const item of pricedItems) {
      if (item.variantId) {
        await decrementVariantStock(item.variantId, item.quantity)
      }
    }

    const order = await ordersRepository.create({
      userId,
      checkout: input,
      shippingAddressJson,
      totals: { subtotal, discountTotal, shippingTotal, taxTotal, grandTotal },
      items: pricedItems
    })

    if (couponId) await couponsService.incrementUsage(couponId)
    await cartRepository.clear(cart.id)
    return order
  },

  async updateStatus(orderId: string, status: Parameters<typeof ordersRepository.updateStatus>[1]) {
    const updated = await ordersRepository.updateStatus(orderId, status)
    if (!updated) throw notFound('Order not found')
    return updated
  }
}
