/**
 * @description server/services/adminStatsService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { count, eq, sql, sum } from 'drizzle-orm'
import { useDb } from '../database/client'
import { categories, orders, products, users } from '../database/schema'

export const adminStatsService = {
  async overview() {
    const db = useDb()

    const [salesRow] = await db
      .select({ value: sum(orders.grandTotal) })
      .from(orders)
      .where(eq(orders.paymentStatus, 'paid'))

    const [ordersRow] = await db.select({ value: count() }).from(orders)
    const [customersRow] = await db
      .select({ value: count() })
      .from(users)
      .where(eq(users.role, 'customer'))
    const [productsRow] = await db.select({ value: count() }).from(products)

    const totalSales = Number(salesRow?.value || 0)
    const totalOrders = ordersRow?.value || 0
    const totalCustomers = customersRow?.value || 0
    const conversionRate =
      totalCustomers === 0 ? 0 : Number(((totalOrders / totalCustomers) * 100).toFixed(1))

    const recentOrders = await db.query.orders.findMany({
      orderBy: (fields, { desc: d }) => [d(fields.createdAt)],
      limit: 8
    })

    const categoryRows = await db
      .select({
        id: categories.id,
        nameEn: categories.nameEn,
        nameAr: categories.nameAr,
        productCount: sql<number>`count(${products.id})`
      })
      .from(categories)
      .leftJoin(products, eq(products.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(categories.sortOrder)

    const salesSeries = recentOrders
      .slice()
      .reverse()
      .map((order, index) => ({
        label: `O${index + 1}`,
        value: order.grandTotal
      }))

    return {
      kpis: {
        totalSales,
        totalOrders,
        totalCustomers,
        conversionRate,
        totalProducts: productsRow?.value || 0
      },
      salesSeries:
        salesSeries.length > 0
          ? salesSeries
          : [
              { label: 'W1', value: 4200 },
              { label: 'W2', value: 5100 },
              { label: 'W3', value: 4800 },
              { label: 'W4', value: 6200 }
            ],
      categories: categoryRows.map((row) => ({
        id: row.id,
        nameEn: row.nameEn,
        nameAr: row.nameAr,
        productCount: Number(row.productCount || 0)
      })),
      recentOrders
    }
  }
}
