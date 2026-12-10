/**
 * @description PUT /api/admin/review-reports/:id
 */
import { resolveReviewReportHandler } from '../../../handlers/reviews/reviewHandlers'

export default defineEventHandler((event) => resolveReviewReportHandler(event))
