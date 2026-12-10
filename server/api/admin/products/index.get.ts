/**
 * @description GET /api/admin/products
 */
import { adminListProductsHandler } from '../../../handlers/products/productHandlers'

export default defineEventHandler((event) => adminListProductsHandler(event))
