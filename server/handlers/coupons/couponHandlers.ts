/**
 * @description Storefront coupon validation handlers
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { z } from 'zod'
import { couponsService } from '../../services/couponsService'
import { ok, parseBody } from '../../utils/parse'
import { requireAuthUser } from '../../utils/auth'

const validateSchema = z.object({
  code: z.string().min(2).max(40),
  subtotal: z.number().min(0)
})

/**
 * @description Validate a coupon against a subtotal for authenticated checkout
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function validateCouponHandler(event: H3Event) {
  await requireAuthUser(event)
  const input = await parseBody(event, validateSchema)
  return ok(await couponsService.validateAndCalculate(input.code, input.subtotal))
}
