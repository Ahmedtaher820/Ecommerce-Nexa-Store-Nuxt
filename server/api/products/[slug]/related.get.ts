import { getRelatedProductsHandler } from '../../../handlers/products/productHandlers'
export default defineEventHandler((event) => getRelatedProductsHandler(event))
