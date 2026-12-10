/**
 * @description GET /api/admin/review-reports
 */
import { listReviewReportsHandler } from '../../../handlers/reviews/reviewHandlers'

export default defineEventHandler((event) => listReviewReportsHandler(event))
