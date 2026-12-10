import { checkoutHandler } from '../../handlers/orders/orderHandlers'
export default defineEventHandler((event) => checkoutHandler(event))
