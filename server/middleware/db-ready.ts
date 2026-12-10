/**
 * @description Ensure DB schema/seed before handling API/storefront requests
 */
import { ensureDatabaseReady, shouldAutoBootstrap } from '../database/bootstrap'

export default defineEventHandler(async (event) => {
  if (!shouldAutoBootstrap()) return

  const path = getRequestURL(event).pathname
  // Skip for static-like paths; still run for API + SSR page data
  if (path.startsWith('/_nuxt') || path.startsWith('/images') || path === '/favicon.ico') {
    return
  }
  try {
    await ensureDatabaseReady()
  } catch (error: unknown) {
    // Let the route handler surface a clean error for API calls
    if (path.startsWith('/api/')) {
      throw createError({
        statusCode: 503,
        statusMessage: 'Database unavailable',
        message: error instanceof Error ? error.message : 'Database bootstrap failed'
      })
    }
  }
})
