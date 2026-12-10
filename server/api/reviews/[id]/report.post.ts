/**
 * @description POST /api/reviews/:id/report
 */
import { reportReviewHandler } from '../../../handlers/reviews/reviewHandlers'

export default defineEventHandler((event) => reportReviewHandler(event))
