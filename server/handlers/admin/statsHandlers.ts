/**
 * @description server/handlers/admin/statsHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { adminStatsService } from '../../services/adminStatsService'
import { PERMISSIONS } from '../../constants/permissions'
import { requirePermission } from '../../utils/auth'
import { ok } from '../../utils/parse'

export async function adminOverviewHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.ANALYTICS_VIEW)
  return ok(await adminStatsService.overview())
}
