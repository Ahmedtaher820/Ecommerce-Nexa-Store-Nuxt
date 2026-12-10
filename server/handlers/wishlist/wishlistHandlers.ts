/**
 * @description server/handlers/wishlist/wishlistHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { wishlistService } from '../../services/wishlistService'
import { wishlistToggleSchema } from '../../validation/wishlist'
import { idParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams } from '../../utils/parse'
import { requireAuthUser } from '../../utils/auth'

export async function listWishlistHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  return ok(await wishlistService.list(user.id))
}

export async function toggleWishlistHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const input = await parseBody(event, wishlistToggleSchema)
  return ok(await wishlistService.toggle(user.id, input.productId))
}

export async function removeWishlistHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  return ok(await wishlistService.remove(user.id, id))
}

/**
 * @description Move wishlist product into cart
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function moveWishlistToCartHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  return ok(await wishlistService.moveToCart(user.id, id))
}
