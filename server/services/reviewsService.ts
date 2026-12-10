/**
 * @description server/services/reviewsService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { reviewsRepository } from '../repositories/reviewsRepository'
import { productsRepository } from '../repositories/productsRepository'
import { ordersRepository } from '../repositories/ordersRepository'
import type {
  ReviewCreateInput,
  ReviewListQuery,
  ReviewUpdateInput
} from '../validation/review'
import { badRequest, forbidden, notFound } from '../utils/errors'

export const reviewsService = {
  async list(query: ReviewListQuery) {
    return reviewsRepository.list(query)
  },

  async create(userId: string, input: ReviewCreateInput) {
    const product = await productsRepository.findById(input.productId)
    if (!product || !product.isActive) throw notFound('Product not found')

    const existing = await reviewsRepository.findByUserAndProduct(userId, input.productId)
    if (existing) throw badRequest('You already reviewed this product')

    const purchase = await ordersRepository.userPurchasedProduct(userId, input.productId)
    if (!purchase.purchased) {
      throw forbidden('Only verified purchasers can leave a review')
    }

    const review = await reviewsRepository.create(userId, input, {
      orderId: purchase.orderId,
      isVerifiedPurchase: true
    })
    return review
  },

  async update(userId: string, reviewId: string, input: ReviewUpdateInput) {
    const updated = await reviewsRepository.update(reviewId, userId, input)
    if (!updated) throw notFound('Review not found')
    return updated
  },

  async remove(userId: string, reviewId: string, asAdmin = false) {
    const ok = await reviewsRepository.remove(reviewId, asAdmin ? undefined : userId)
    if (!ok) throw notFound('Review not found')
    if (asAdmin) {
      // rating refresh handled after moderation approve path primarily
    }
    return { success: true }
  },

  async moderate(reviewId: string, status: 'pending' | 'approved' | 'rejected') {
    const review = await reviewsRepository.setStatus(reviewId, status)
    if (!review) throw notFound('Review not found')
    const stats = await reviewsRepository.statsForProduct(review.productId)
    await productsRepository.updateRatingStats(
      review.productId,
      stats.averageRating,
      stats.reviewCount
    )
    return { review, stats }
  },

  async addComment(userId: string, reviewId: string, body: string) {
    const review = await reviewsRepository.findById(reviewId)
    if (!review) throw notFound('Review not found')
    return reviewsRepository.addComment(reviewId, userId, body)
  },

  async removeComment(userId: string, commentId: string, asAdmin = false) {
    const ok = await reviewsRepository.removeComment(commentId, asAdmin ? undefined : userId)
    if (!ok) throw notFound('Comment not found')
    return { success: true }
  },

  async productStats(productId: string) {
    return reviewsRepository.statsForProduct(productId)
  }
}
