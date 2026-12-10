import { getCategoryBySlugHandler } from '../../handlers/categories/categoryHandlers'
export default defineEventHandler((event) => getCategoryBySlugHandler(event))
