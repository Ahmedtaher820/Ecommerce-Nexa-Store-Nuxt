/**
 * @description Nitro plugin — ensure Turso/local DB schema + demo seed on cold start
 */
export default defineNitroPlugin(async () => {
  try {
    const { ensureDatabaseReady, shouldAutoBootstrap } = await import('../database/bootstrap')
    if (!shouldAutoBootstrap()) return
    const result = await ensureDatabaseReady()
    console.info('[nexa] database bootstrap:', result.status)
  } catch (error: unknown) {
    // Do not crash the server process; handlers will surface errors until DB is reachable
    console.error(
      '[nexa] database bootstrap failed:',
      error instanceof Error ? error.message : error
    )
  }
})
