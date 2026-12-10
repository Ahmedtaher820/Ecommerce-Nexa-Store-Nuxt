/**
 * @description GET /api/health — bootstrap status + product count (no secrets)
 */
import type { H3Event } from 'h3'
import { probeCatalog } from '../database/bootstrap'
import { ok } from '../utils/parse'

export default defineEventHandler(async (event: H3Event) => {
  const probe = await probeCatalog()
  // Schema/connectivity failure → 503; empty-but-seeding catalog stays 200
  if (!probe.ok) {
    setResponseStatus(event, 503)
  }
  setHeader(event, 'Cache-Control', 'no-store')
  return ok(probe)
})
