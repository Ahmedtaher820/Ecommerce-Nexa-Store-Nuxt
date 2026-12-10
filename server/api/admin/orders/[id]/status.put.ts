import { updateOrderStatusHandler } from '../../../../handlers/orders/orderHandlers'
export default defineEventHandler((event) => updateOrderStatusHandler(event))
