/**
 * @description Public testimonials derived from approved verified reviews
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import type { H3Event } from 'h3'
import { and, desc, eq, gte } from 'drizzle-orm'
import { useDb } from '../../database/client'
import { reviews } from '../../database/schema'
import { ok } from '../../utils/parse'
import { setPublicReadCache } from '../../utils/cacheHeaders'

/**
 * @description GET /api/testimonials — approved high-rated reviews for home
 * @param {H3Event} event
 * @returns {Promise<{ data: unknown[] }>}
 */
export async function listTestimonialsHandler(event: H3Event) {
  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  const db = useDb()
  const rows = await db.query.reviews.findMany({
    where: and(eq(reviews.status, 'approved'), gte(reviews.rating, 4)),
    orderBy: [desc(reviews.createdAt)],
    limit: 6,
    with: {
      user: true,
      product: true
    }
  })

  setPublicReadCache(event, 120)
  return ok(
    rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      title: row.title,
      body: row.body,
      isVerifiedPurchase: row.isVerifiedPurchase,
      authorName: row.user?.fullName || 'Customer',
      productNameEn: row.product?.nameEn,
      productNameAr: row.product?.nameAr,
      productSlug: row.product?.slug
    }))
  )
  //#endregion
}
