/**
 * @description server/services/customersService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, count, eq, like, or } from 'drizzle-orm'
import { useDb } from '../database/client'
import { users } from '../database/schema'
import { buildPaginationMeta, normalizePagination } from '../utils/pagination'
import { paginationSchema } from '../validation/common'
import { z } from 'zod'

export const customerListQuerySchema = paginationSchema.extend({
  q: z.string().trim().max(120).optional()
})

export type CustomerListQuery = z.infer<typeof customerListQuerySchema>

export const customersService = {
  async list(query: CustomerListQuery) {
    const db = useDb()
    const { page, pageSize, offset, limit } = normalizePagination(query)
    const filters = [eq(users.role, 'customer')]
    if (query.q) {
      const term = `%${query.q}%`
      filters.push(or(like(users.email, term), like(users.fullName, term))!)
    }
    const where = and(...filters)
    const [totalRow] = await db.select({ value: count() }).from(users).where(where)
    const items = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        createdAt: users.createdAt
      })
      .from(users)
      .where(where)
      .limit(limit)
      .offset(offset)
    return {
      items,
      meta: buildPaginationMeta(totalRow?.value || 0, page, pageSize)
    }
  }
}
