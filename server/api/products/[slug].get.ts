import { getProductBySlugHandler } from '../../handlers/products/productHandlers'
export default defineEventHandler((event) => getProductBySlugHandler(event))
