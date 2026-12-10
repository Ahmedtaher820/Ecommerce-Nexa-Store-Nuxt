/**
 * @description server/handlers/orders/orderHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { ordersService } from '../../services/ordersService'
import { checkoutSchema, orderListQuerySchema, orderStatusUpdateSchema } from '../../validation/order'
import { idParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams, parseQuery } from '../../utils/parse'
import { PERMISSIONS } from '../../constants/permissions'
import { requireAuthUser, requirePermission } from '../../utils/auth'

export async function listMyOrdersHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const query = parseQuery(event, orderListQuerySchema)
  const result = await ordersService.listForUser(user.id, query)
  return ok(result.items, result.meta)
}

export async function getMyOrderHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  return ok(await ordersService.getForUser(user.id, id))
}

export async function checkoutHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const input = await parseBody(event, checkoutSchema)
  const order = await ordersService.checkout(user.id, input)
  setResponseStatus(event, 201)
  return ok(order)
}

export async function listAllOrdersHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.ORDERS_MANAGE)
  const query = parseQuery(event, orderListQuerySchema)
  const result = await ordersService.listAll(query)
  return ok(result.items, result.meta)
}

export async function updateOrderStatusHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.ORDERS_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, orderStatusUpdateSchema)
  return ok(await ordersService.updateStatus(id, input.status))
}
