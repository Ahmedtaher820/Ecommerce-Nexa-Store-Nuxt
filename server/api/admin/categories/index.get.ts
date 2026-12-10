import { listCategoriesHandler } from '../../../handlers/categories/categoryHandlers'
import { requireAdminUser } from '../../../utils/auth'
export default defineEventHandler(async (event) => {
  await requireAdminUser(event)
  return listCategoriesHandler(event)
})
