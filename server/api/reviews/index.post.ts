import { createReviewHandler } from '../../handlers/reviews/reviewHandlers'
export default defineEventHandler((event) => createReviewHandler(event))
