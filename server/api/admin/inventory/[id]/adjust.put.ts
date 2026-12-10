/**
 * @description PUT /api/admin/inventory/:id/adjust — id is variantId
 */
import { adjustInventoryHandler } from '../../../../handlers/admin/inventoryHandlers'

export default defineEventHandler((event) => adjustInventoryHandler(event))
