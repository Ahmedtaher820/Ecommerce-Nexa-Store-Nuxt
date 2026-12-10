/**
 * @description Search suggestion handlers (products + categories)
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import type { H3Event } from 'h3'
import { and, eq, like, or } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../database/client'
import { categories, products } from '../../database/schema'
import { ok, parseQuery } from '../../utils/parse'

const suggestQuerySchema = z.object({
  q: z.string().trim().min(1).max(80)
})

/**
 * @description GET /api/search/suggest?q= — debounced client suggestions
 * @param {H3Event} event
 * @returns {Promise<{ data: { products: unknown[], categories: unknown[] } }>}
 */
export async function searchSuggestHandler(event: H3Event) {
  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  const { q } = parseQuery(event, suggestQuerySchema)
  const db = useDb()
  const term = `%${q}%`

  const productRows = await db
    .select({
      id: products.id,
      slug: products.slug,
      nameEn: products.nameEn,
      nameAr: products.nameAr,
      price: products.price
    })
    .from(products)
    .where(
      and(
        eq(products.isActive, true),
        or(like(products.nameEn, term), like(products.nameAr, term), like(products.slug, term))!
      )
    )
    .limit(6)

  const categoryRows = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      nameEn: categories.nameEn,
      nameAr: categories.nameAr
    })
    .from(categories)
    .where(
      and(
        eq(categories.isActive, true),
        or(like(categories.nameEn, term), like(categories.nameAr, term), like(categories.slug, term))!
      )
    )
    .limit(4)

  return ok({ products: productRows, categories: categoryRows })
  //#endregion
}
