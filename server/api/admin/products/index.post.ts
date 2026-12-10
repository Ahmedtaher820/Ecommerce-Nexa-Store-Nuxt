import { createProductHandler } from '../../../handlers/products/productHandlers'
export default defineEventHandler((event) => createProductHandler(event))
