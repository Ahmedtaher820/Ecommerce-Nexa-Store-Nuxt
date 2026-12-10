import { listProductsHandler } from '../../../handlers/products/productHandlers'
import { requireAdminUser } from '../../../utils/auth'
export default defineEventHandler(async (event) => {
  await requireAdminUser(event)
  return listProductsHandler(event)
})
