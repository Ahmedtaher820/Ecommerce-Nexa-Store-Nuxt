/**
 * @description server/repositories/ordersRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, count, desc, eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { orderItems, orders, payments, type Order } from '../database/schema'
import type { CheckoutInput, OrderListQuery } from '../validation/order'
import { createId } from '../utils/id'
import { buildPaginationMeta, normalizePagination, type Paginated } from '../utils/pagination'

export type OrderItemInput = {
  productId: string
  variantId?: string | null
  productNameEn: string
  productNameAr: string
  sku?: string | null
  quantity: number
  unitPrice: number
  lineTotal: number
}

export const ordersRepository = {
  async list(query: OrderListQuery, userId?: string): Promise<Paginated<Order>> {
    const db = useDb()
    const { page, pageSize, offset, limit } = normalizePagination(query)
    const filters = []
    if (userId) filters.push(eq(orders.userId, userId))
    if (query.userId) filters.push(eq(orders.userId, query.userId))
    if (query.status) filters.push(eq(orders.status, query.status))
    const where = filters.length ? and(...filters) : undefined

    const [totalRow] = await db.select({ value: count() }).from(orders).where(where)
    const items = await db
      .select()
      .from(orders)
      .where(where)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset)

    return {
      items,
      meta: buildPaginationMeta(totalRow?.value || 0, page, pageSize)
    }
  },

  async findById(id: string, userId?: string) {
    const db = useDb()
    const order = await db.query.orders.findFirst({
      where: userId ? and(eq(orders.id, id), eq(orders.userId, userId)) : eq(orders.id, id),
      with: { items: true }
    })
    return order
  },

  async userPurchasedProduct(userId: string, productId: string) {
    const db = useDb()
    const rows = await db
      .select()
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(eq(orders.userId, userId), eq(orderItems.productId, productId)))
      .limit(20)

    const eligible = rows.find((row) => row.orders.status !== 'cancelled')
    if (!eligible) return { purchased: false as const, orderId: null, verified: false as const }

    const verified =
      eligible.orders.paymentStatus === 'paid' ||
      ['confirmed', 'processing', 'shipped', 'delivered'].includes(eligible.orders.status)

    return {
      purchased: true as const,
      orderId: eligible.orders.id,
      verified
    }
  },

  async create(params: {
    userId: string
    checkout: CheckoutInput
    shippingAddressJson: string
    totals: {
      subtotal: number
      discountTotal: number
      shippingTotal: number
      taxTotal: number
      grandTotal: number
    }
    items: OrderItemInput[]
  }) {
    const db = useDb()
    const id = createId()
    const orderNumber = `NX-${Date.now().toString(36).toUpperCase()}-${id.slice(0, 4).toUpperCase()}`
    const paymentStatus =
      params.checkout.paymentMethod === 'simulated_cod' ? 'pending' : 'paid'
    const orderStatus = paymentStatus === 'paid' ? 'confirmed' : 'pending'

    const [order] = await db
      .insert(orders)
      .values({
        id,
        orderNumber,
        userId: params.userId,
        status: orderStatus,
        subtotal: params.totals.subtotal,
        discountTotal: params.totals.discountTotal,
        shippingTotal: params.totals.shippingTotal,
        taxTotal: params.totals.taxTotal,
        grandTotal: params.totals.grandTotal,
        paymentMethod: params.checkout.paymentMethod,
        paymentStatus,
        shippingMethod: params.checkout.shippingMethod,
        shippingAddressJson: params.shippingAddressJson,
        couponCode: params.checkout.couponCode || null,
        notes: params.checkout.notes || null
      })
      .returning()

    if (!order) throw new Error('Failed to create order')

    for (const item of params.items) {
      await db.insert(orderItems).values({
        id: createId(),
        orderId: id,
        productId: item.productId,
        variantId: item.variantId || null,
        productNameEn: item.productNameEn,
        productNameAr: item.productNameAr,
        sku: item.sku || null,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal
      })
    }

    await db.insert(payments).values({
      id: createId(),
      orderId: id,
      provider: params.checkout.paymentMethod,
      amount: params.totals.grandTotal,
      currency: 'USD',
      status: paymentStatus,
      reference: `SIM-${orderNumber}`,
      simulated: true
    })

    return this.findById(id)
  },

  async updateStatus(id: string, status: Order['status']) {
    const db = useDb()
    const [row] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning()
    return row
  }
}
