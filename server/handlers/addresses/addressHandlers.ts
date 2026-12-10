/**
 * @description server/handlers/addresses/addressHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { addressesService } from '../../services/addressesService'
import { addressCreateSchema, addressUpdateSchema } from '../../validation/address'
import { idParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams } from '../../utils/parse'
import { requireAuthUser } from '../../utils/auth'

export async function listAddressesHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  return ok(await addressesService.list(user.id))
}

export async function createAddressHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const input = await parseBody(event, addressCreateSchema)
  const address = await addressesService.create(user.id, input)
  setResponseStatus(event, 201)
  return ok(address)
}

export async function updateAddressHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, addressUpdateSchema)
  return ok(await addressesService.update(user.id, id, input))
}

export async function deleteAddressHandler(event: H3Event) {
  const user = await requireAuthUser(event)
  const { id } = parseParams(event, idParamSchema)
  return ok(await addressesService.remove(user.id, id))
}
