/**
 * @description Admin customer list handlers with RBAC
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { customersService, customerListQuerySchema } from '../../services/customersService'
import { PERMISSIONS } from '../../constants/permissions'
import { requirePermission } from '../../utils/auth'
import { ok, parseQuery } from '../../utils/parse'

export async function listCustomersHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.CUSTOMERS_MANAGE)
  const query = parseQuery(event, customerListQuerySchema)
  const result = await customersService.list(query)
  return ok(result.items, result.meta)
}
