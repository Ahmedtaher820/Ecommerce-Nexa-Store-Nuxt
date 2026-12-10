import { moderateCommentHandler } from '../../../../handlers/admin/commentHandlers'
export default defineEventHandler((event) => moderateCommentHandler(event))
