/**
 * @description server/handlers/cart/cartHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { cartService } from '../../services/cartService'
import { cartAddSchema, cartUpdateQtySchema } from '../../validation/cart'
import { idParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams } from '../../utils/parse'
import { requireAuthUser } from '../../utils/auth'

export async function getCartHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  return ok(await cartService.getForUser(user.id))
}

export async function addCartItemHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const input = await parseBody(event, cartAddSchema)
  return ok(await cartService.addItem(user.id, input))
}

export async function updateCartItemHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, cartUpdateQtySchema)
  return ok(await cartService.updateQuantity(user.id, id, input.quantity))
}

export async function removeCartItemHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  return ok(await cartService.removeItem(user.id, id))
}
