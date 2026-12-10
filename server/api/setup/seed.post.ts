/**
 * @description POST /api/setup/seed — one-shot catalog seed (guarded by SETUP_SECRET)
 */
import type { H3Event } from 'h3'
import { runSeedNow } from '../../database/bootstrap'
import { ok } from '../../utils/parse'

export default defineEventHandler(async (event: H3Event) => {
  const expected = process.env.SETUP_SECRET || process.env.NUXT_SESSION_PASSWORD
  const headerSecret = getHeader(event, 'x-setup-secret')
  const querySecret = getQuery(event).secret
  let bodySecret: unknown
  try {
    const body = await readBody<{ secret?: string }>(event)
    bodySecret = body?.secret
  } catch {
    bodySecret = undefined
  }
  const provided = headerSecret || querySecret || bodySecret

  if (!expected || String(provided || '') !== String(expected)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid setup secret' })
  }

  setResponseStatus(event, 200)
  const result = await runSeedNow()
  return ok(result)
})
