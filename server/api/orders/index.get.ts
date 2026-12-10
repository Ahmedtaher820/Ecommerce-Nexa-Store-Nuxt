import { listMyOrdersHandler } from '../../handlers/orders/orderHandlers'
export default defineEventHandler((event) => listMyOrdersHandler(event))
