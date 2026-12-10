/**
 * @description GET /api/admin/categories
 */
import { adminListCategoriesHandler } from '../../../handlers/categories/categoryHandlers'

export default defineEventHandler((event) => adminListCategoriesHandler(event))
