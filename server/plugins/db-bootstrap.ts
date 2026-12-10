/**
 * @description Nitro plugin — ensure schema on cold start; kick background seed (non-blocking)
 */
export default defineNitroPlugin(() => {
  // Do not await seed here — Vercel cold starts must stay short
  void (async () => {
    try {
      const {
        ensureSchemaReady,
        shouldAutoBootstrap,
        startBackgroundSeedIfNeeded
      } = await import('../database/bootstrap')
      if (!shouldAutoBootstrap()) return
      await ensureSchemaReady()
      const seed = await startBackgroundSeedIfNeeded()
      console.info('[nexa] schema ready; seed:', seed.status)
    } catch (error: unknown) {
      console.error(
        '[nexa] database bootstrap failed:',
        error instanceof Error ? error.message : error
      )
    }
  })()
})
