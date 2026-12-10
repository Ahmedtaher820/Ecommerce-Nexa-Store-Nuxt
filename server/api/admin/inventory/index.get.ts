/**
 * @description GET /api/admin/inventory
 */
import { listInventoryHandler } from '../../../handlers/admin/inventoryHandlers'

export default defineEventHandler((event) => listInventoryHandler(event))
