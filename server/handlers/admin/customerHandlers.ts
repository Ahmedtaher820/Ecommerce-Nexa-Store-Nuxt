/**
 * @description server/handlers/admin/customerHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { customersService, customerListQuerySchema } from '../../services/customersService'
import { requireAdminUser } from '../../utils/auth'
import { ok, parseQuery } from '../../utils/parse'

export async function listCustomersHandler(event: H3Event) {
  await requireAdminUser(event)
  const query = parseQuery(event, customerListQuerySchema)
  const result = await customersService.list(query)
  return ok(result.items, result.meta)
}
