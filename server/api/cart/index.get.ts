import { getCartHandler } from '../../handlers/cart/cartHandlers'
export default defineEventHandler((event) => getCartHandler(event))
