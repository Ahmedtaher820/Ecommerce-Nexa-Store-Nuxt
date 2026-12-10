/**
 * @description server/repositories/reviewsRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, asc, count, desc, eq } from 'drizzle-orm'
import { useDb } from '../database/client'
import { reviewComments, reviewReports, reviews, type Review } from '../database/schema'
import type { ReviewCreateInput, ReviewListQuery, ReviewUpdateInput } from '../validation/review'
import { createId } from '../utils/id'
import { buildPaginationMeta, normalizePagination, type Paginated } from '../utils/pagination'

function sortReviews(sort: ReviewListQuery['sort']) {
  switch (sort) {
    case 'oldest':
      return asc(reviews.createdAt)
    case 'rating_high':
      return desc(reviews.rating)
    case 'rating_low':
      return asc(reviews.rating)
    case 'newest':
    default:
      return desc(reviews.createdAt)
  }
}

export const reviewsRepository = {
  async list(query: ReviewListQuery): Promise<Paginated<Review>> {
    const db = useDb()
    const { page, pageSize, offset, limit } = normalizePagination(query)
    const filters = []
    if (query.productId) filters.push(eq(reviews.productId, query.productId))
    if (query.userId) filters.push(eq(reviews.userId, query.userId))
    if (query.rating) filters.push(eq(reviews.rating, query.rating))
    if (query.status) filters.push(eq(reviews.status, query.status))
    else if (!query.userId) filters.push(eq(reviews.status, 'approved'))

    const where = filters.length ? and(...filters) : undefined
    const [totalRow] = await db.select({ value: count() }).from(reviews).where(where)
    const items = await db
      .select()
      .from(reviews)
      .where(where)
      .orderBy(sortReviews(query.sort))
      .limit(limit)
      .offset(offset)

    return {
      items,
      meta: buildPaginationMeta(totalRow?.value || 0, page, pageSize)
    }
  },

  async findById(id: string) {
    const db = useDb()
    return db.query.reviews.findFirst({
      where: eq(reviews.id, id),
      with: { comments: true }
    })
  },

  async findByUserAndProduct(userId: string, productId: string) {
    const db = useDb()
    return db.query.reviews.findFirst({
      where: and(eq(reviews.userId, userId), eq(reviews.productId, productId))
    })
  },

  async create(
    userId: string,
    input: ReviewCreateInput,
    meta: { orderId?: string | null; isVerifiedPurchase: boolean }
  ) {
    const db = useDb()
    const [row] = await db
      .insert(reviews)
      .values({
        id: createId(),
        productId: input.productId,
        userId,
        orderId: meta.orderId || null,
        rating: input.rating,
        title: input.title || null,
        body: input.body,
        isVerifiedPurchase: meta.isVerifiedPurchase,
        status: 'pending'
      })
      .returning()
    if (!row) throw new Error('Failed to create review')
    return row
  },

  async update(id: string, userId: string, input: ReviewUpdateInput) {
    const db = useDb()
    const [row] = await db
      .update(reviews)
      .set({
        ...input,
        updatedAt: new Date(),
        status: 'pending'
      })
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .returning()
    return row
  },

  async remove(id: string, userId?: string) {
    const db = useDb()
    const where = userId ? and(eq(reviews.id, id), eq(reviews.userId, userId)) : eq(reviews.id, id)
    const result = await db.delete(reviews).where(where).returning()
    return result.length > 0
  },

  async setStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
    const db = useDb()
    const [row] = await db
      .update(reviews)
      .set({ status, updatedAt: new Date() })
      .where(eq(reviews.id, id))
      .returning()
    return row
  },

  async statsForProduct(productId: string) {
    const db = useDb()
    const approved = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.productId, productId), eq(reviews.status, 'approved')))
    const reviewCount = approved.length
    const averageRating =
      reviewCount === 0
        ? 0
        : Number(
            (approved.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(2)
          )
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const r of approved) {
      const key = r.rating as 1 | 2 | 3 | 4 | 5
      distribution[key] += 1
    }
    return { averageRating, reviewCount, distribution }
  },

  async addComment(reviewId: string, userId: string, body: string) {
    const db = useDb()
    const [row] = await db
      .insert(reviewComments)
      .values({
        id: createId(),
        reviewId,
        userId,
        body,
        status: 'approved'
      })
      .returning()
    if (!row) throw new Error('Failed to create comment')
    return row
  },

  async removeComment(id: string, userId?: string) {
    const db = useDb()
    const where = userId
      ? and(eq(reviewComments.id, id), eq(reviewComments.userId, userId))
      : eq(reviewComments.id, id)
    const result = await db.delete(reviewComments).where(where).returning()
    return result.length > 0
  },

  async setCommentStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
    const db = useDb()
    const [row] = await db
      .update(reviewComments)
      .set({ status })
      .where(eq(reviewComments.id, id))
      .returning()
    return row
  },

  /**
   * @description Create a review report from a customer
   * @param {string} reviewId
   * @param {string} reporterId
   * @param {string} reason
   * @returns {Promise<typeof reviewReports.$inferSelect>}
   */
  async createReport(reviewId: string, reporterId: string, reason: string) {
    const db = useDb()
    const [row] = await db
      .insert(reviewReports)
      .values({
        id: createId(),
        reviewId,
        reporterId,
        reason,
        status: 'open'
      })
      .returning()
    if (!row) throw new Error('Failed to create review report')
    return row
  },

  async listReports(status: 'open' | 'resolved' | 'dismissed' = 'open') {
    const db = useDb()
    return db.query.reviewReports.findMany({
      where: eq(reviewReports.status, status),
      with: { review: true },
      orderBy: [desc(reviewReports.createdAt)]
    })
  },

  async resolveReport(id: string, status: 'resolved' | 'dismissed') {
    const db = useDb()
    const [row] = await db
      .update(reviewReports)
      .set({ status })
      .where(eq(reviewReports.id, id))
      .returning()
    return row || null
  }
}
