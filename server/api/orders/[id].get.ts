import { getMyOrderHandler } from '../../handlers/orders/orderHandlers'
export default defineEventHandler((event) => getMyOrderHandler(event))
