/**
 * @description Ensure schema only (never await full seed) before API/SSR handlers
 */
import { ensureSchemaReady, shouldAutoBootstrap, startBackgroundSeedIfNeeded } from '../database/bootstrap'

export default defineEventHandler(async (event) => {
  if (!shouldAutoBootstrap()) return

  const path = getRequestURL(event).pathname
  if (
    path.startsWith('/_nuxt') ||
    path.startsWith('/images') ||
    path === '/favicon.ico' ||
    path === '/favicon.svg' ||
    path.startsWith('/icon-') ||
    path === '/apple-touch-icon.png' ||
    path === '/site.webmanifest'
  ) {
    return
  }

  try {
    // Schema DDL is relatively fast; seed is kicked off in background and must not block
    await ensureSchemaReady()
    void startBackgroundSeedIfNeeded()
  } catch (error: unknown) {
    if (path.startsWith('/api/') && path !== '/api/health') {
      throw createError({
        statusCode: 503,
        statusMessage: 'Database unavailable',
        message: error instanceof Error ? error.message : 'Database schema bootstrap failed'
      })
    }
  }
})
