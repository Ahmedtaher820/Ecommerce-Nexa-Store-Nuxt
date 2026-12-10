import { createCategoryHandler } from '../../../handlers/categories/categoryHandlers'
export default defineEventHandler((event) => createCategoryHandler(event))
