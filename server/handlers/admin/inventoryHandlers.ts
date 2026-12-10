/**
 * @description Admin inventory list and adjust handlers
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { z } from 'zod'
import { inventoryService } from '../../services/inventoryService'
import { idParamSchema } from '../../validation/common'
import { PERMISSIONS } from '../../constants/permissions'
import { requirePermission } from '../../utils/auth'
import { ok, parseBody, parseParams } from '../../utils/parse'

const adjustSchema = z.object({
  quantity: z.number().int().min(0).max(100000),
  note: z.string().max(500).optional()
})

export async function listInventoryHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.INVENTORY_MANAGE)
  return ok(await inventoryService.list())
}

export async function adjustInventoryHandler(event: H3Event) {
  const user = await requirePermission(event, PERMISSIONS.INVENTORY_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, adjustSchema)
  return ok(
    await inventoryService.adjust(id, input.quantity, {
      note: input.note,
      userId: user.id
    })
  )
}
