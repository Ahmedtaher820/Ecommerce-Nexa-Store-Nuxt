import { createCommentHandler } from '../../../handlers/reviews/reviewHandlers'
export default defineEventHandler((event) => createCommentHandler(event))
