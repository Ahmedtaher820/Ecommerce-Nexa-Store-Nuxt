import { moderateReviewHandler } from '../../../../handlers/reviews/reviewHandlers'
export default defineEventHandler((event) => moderateReviewHandler(event))
