/**
 * @description GET /api/products/:id/review-stats
 */
import { productReviewStatsHandler } from '../../../handlers/reviews/reviewHandlers'

export default defineEventHandler((event) => productReviewStatsHandler(event))
