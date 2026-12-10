/**
 * @description server/services/ordersService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { ordersRepository } from '../repositories/ordersRepository'
import { cartRepository } from '../repositories/cartRepository'
import { addressesRepository } from '../repositories/addressesRepository'
import type { CheckoutInput, OrderListQuery } from '../validation/order'
import { badRequest, notFound } from '../utils/errors'

const SHIPPING_RATES = {
  standard: 15,
  express: 35
} as const

const TAX_RATE = 0.15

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

    const subtotal = cart.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const discountTotal = 0
    const shippingTotal = SHIPPING_RATES[input.shippingMethod]
    const taxable = Math.max(0, subtotal - discountTotal)
    const taxTotal = Number((taxable * TAX_RATE).toFixed(2))
    const grandTotal = Number((taxable + shippingTotal + taxTotal).toFixed(2))

    const order = await ordersRepository.create({
      userId,
      checkout: input,
      shippingAddressJson,
      totals: { subtotal, discountTotal, shippingTotal, taxTotal, grandTotal },
      items: cart.items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        productNameEn: item.product?.nameEn || 'Product',
        productNameAr: item.product?.nameAr || 'منتج',
        sku: null,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: Number((item.unitPrice * item.quantity).toFixed(2))
      }))
    })

    await cartRepository.clear(cart.id)
    return order
  },

  async updateStatus(orderId: string, status: Parameters<typeof ordersRepository.updateStatus>[1]) {
    const updated = await ordersRepository.updateStatus(orderId, status)
    if (!updated) throw notFound('Order not found')
    return updated
  }
}
