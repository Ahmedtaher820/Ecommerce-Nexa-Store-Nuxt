/**
 * @description Admin coupon CRUD handlers with RBAC
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { couponsService } from '../../services/couponsService'
import { couponCreateSchema, couponUpdateSchema } from '../../validation/coupon'
import { idParamSchema } from '../../validation/common'
import { PERMISSIONS } from '../../constants/permissions'
import { requirePermission } from '../../utils/auth'
import { ok, parseBody, parseParams } from '../../utils/parse'

export async function listCouponsHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.COUPONS_MANAGE)
  return ok(await couponsService.list())
}

export async function createCouponHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.COUPONS_MANAGE)
  const input = await parseBody(event, couponCreateSchema)
  setResponseStatus(event, 201)
  return ok(await couponsService.create(input))
}

export async function updateCouponHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.COUPONS_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, couponUpdateSchema)
  return ok(await couponsService.update(id, input))
}

export async function deleteCouponHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.COUPONS_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  return ok(await couponsService.remove(id))
}
