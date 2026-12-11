/**
 * @description Non-blocking schema ensure + one-time background seed for Turso/Vercel
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import { count } from 'drizzle-orm'
import type { Client } from '@libsql/client'
import { waitUntil } from '@vercel/functions'
import { products } from './schema'
import { INIT_SCHEMA_STATEMENTS } from './schemaSql'
import { seedDatabase } from './seedCatalog'
import { closeDb, useDb } from './client'
import { createAppLibsqlClient, isRemoteDatabaseUrl } from './connection'
import { wipeDatabaseViaClient } from './wipe'

let schemaPromise: Promise<void> | null = null
let seedPromise: Promise<{ status: string }> | null = null
let seedStarted = false

/**
 * @description Auto bootstrap only on Vercel/Turso (never interfere with local Vitest file DBs)
 * @returns {boolean}
 */
export function shouldAutoBootstrap(): boolean {
  if (process.env.NEXA_AUTO_SEED === '0') return false
  if (process.env.NEXA_AUTO_SEED === '1') return true
  if (process.env.VERCEL === '1' || process.env.VERCEL_ENV) return true
  return isRemoteDatabaseUrl()
}

/**
 * @description Make CREATE statements safe to re-run
 * @param {string} statement
 * @returns {string}
 */
function toIdempotentDdl(statement: string): string {
  return statement
    .replace(/^CREATE TABLE `/i, 'CREATE TABLE IF NOT EXISTS `')
    .replace(/^CREATE UNIQUE INDEX `/i, 'CREATE UNIQUE INDEX IF NOT EXISTS `')
    .replace(/^CREATE INDEX `/i, 'CREATE INDEX IF NOT EXISTS `')
}

/**
 * @description Apply embedded schema DDL without wiping any data
 * @param {Client} client
 * @returns {Promise<void>}
 */
async function ensureSchema(client: Client): Promise<void> {
  // Prefer OFF so CREATE order from drizzle dump is safe; ignore if remote rejects PRAGMA
  try {
    await client.execute('PRAGMA foreign_keys = OFF')
  } catch {
    /* Turso may ignore */
  }

  const ddlStatements = INIT_SCHEMA_STATEMENTS.map(toIdempotentDdl)
  ddlStatements.push(
    `CREATE TABLE IF NOT EXISTS nexa_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`
  )

  // Batch round-trips to Turso (64 sequential executes from a US region was ~10s+)
  try {
    await client.batch(
      ddlStatements.map((sql) => ({ sql })),
      'write'
    )
  } catch (batchError: unknown) {
    // Fallback: run one-by-one so IF NOT EXISTS / already-exists is recoverable
    for (const ddl of ddlStatements) {
      try {
        await client.execute(ddl)
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error)
        if (!/already exists|duplicate/i.test(message)) {
          const batchMsg = batchError instanceof Error ? batchError.message : String(batchError)
          throw new Error(`Schema DDL failed: ${message} (batch: ${batchMsg})\nSQL: ${ddl.slice(0, 180)}`)
        }
      }
    }
  }

  try {
    await client.execute('PRAGMA foreign_keys = ON')
  } catch {
    /* ignore */
  }
}

/**
 * @description Ensure schema exists (idempotent, never drops tables). Safe to await on requests.
 * @returns {Promise<void>}
 */
export async function ensureSchemaReady(): Promise<void> {
  if (!shouldAutoBootstrap()) return
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const client = createAppLibsqlClient()
      try {
        await ensureSchema(client)
      } finally {
        client.close()
      }
      closeDb()
    })().catch((error: unknown) => {
      schemaPromise = null
      throw error
    })
  }
  await schemaPromise
}

/**
 * @description Read product count; null if table still missing
 * @returns {Promise<number | null>}
 */
async function readProductCount(): Promise<number | null> {
  try {
    const db = useDb()
    const [row] = await db.select({ value: count() }).from(products)
    return Number(row?.value ?? 0)
  } catch {
    return null
  }
}

/**
 * @description Read nexa_meta value
 * @param {Client} client
 * @param {string} key
 * @returns {Promise<string | null>}
 */
async function getMeta(client: Client, key: string): Promise<string | null> {
  try {
    const result = await client.execute({
      sql: 'SELECT value FROM nexa_meta WHERE key = ?',
      args: [key]
    })
    const row = result.rows[0] as Record<string, unknown> | undefined
    if (!row) return null
    return String(row.value ?? row[0] ?? '') || null
  } catch {
    return null
  }
}

/**
 * @description Age of a nexa_meta row in ms (null if missing)
 * @param {Client} client
 * @param {string} key
 * @returns {Promise<number | null>}
 */
async function getMetaAgeMs(client: Client, key: string): Promise<number | null> {
  try {
    const result = await client.execute({
      sql: 'SELECT updated_at FROM nexa_meta WHERE key = ?',
      args: [key]
    })
    const row = result.rows[0] as Record<string, unknown> | undefined
    if (!row) return null
    const updatedAt = Number(row.updated_at ?? row[0] ?? 0)
    if (!updatedAt) return null
    return Math.max(0, Date.now() - updatedAt)
  } catch {
    return null
  }
}

/**
 * @description Upsert nexa_meta value
 * @param {Client} client
 * @param {string} key
 * @param {string} value
 * @returns {Promise<void>}
 */
async function setMeta(client: Client, key: string, value: string): Promise<void> {
  await client.execute({
    sql: `INSERT INTO nexa_meta (key, value, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    args: [key, value, Date.now()]
  })
}

/**
 * @description Keep a promise alive after the HTTP response on Vercel (best-effort)
 * @param {Promise<unknown>} promise
 * @returns {void}
 */
function keepAlive(promise: Promise<unknown>): void {
  try {
    waitUntil(promise)
  } catch {
    /* non-Vercel runtimes */
  }
}

/**
 * @description Wipe incomplete catalog (products=0, seed not complete) then re-apply schema
 * @returns {Promise<void>}
 */
async function wipeIncompleteCatalog(): Promise<void> {
  const client = createAppLibsqlClient()
  try {
    const dropped = await wipeDatabaseViaClient(client)
    console.info(`[nexa] wiped incomplete catalog (${dropped} tables) before reseed`)
  } finally {
    client.close()
  }
  closeDb()
  schemaPromise = null
  await ensureSchemaReady()
}

/**
 * @description Run catalog seed once in the background — never blocks HTTP handlers
 * @returns {Promise<{ status: string }>}
 */
export async function startBackgroundSeedIfNeeded(): Promise<{ status: string }> {
  if (!shouldAutoBootstrap()) return { status: 'skipped-local' }

  await ensureSchemaReady()

  const productCount = await readProductCount()
  if (productCount !== null && productCount > 0) {
    return { status: 'ready-existing-catalog' }
  }

  const gateClient = createAppLibsqlClient()
  try {
    const seedFlag = await getMeta(gateClient, 'seed_complete')
    if (seedFlag === '1') {
      // Explicit empty catalog after a completed seed — do not wipe/reseed
      return { status: 'seed-marked-complete' }
    }
    const inProgress = await getMeta(gateClient, 'seed_in_progress')
    if (inProgress === '1') {
      if (seedStarted) return { status: 'seed-already-running' }
      const ageMs = await getMetaAgeMs(gateClient, 'seed_in_progress')
      // Another isolate may still be seeding — avoid wipe storms for ~2 minutes
      if (ageMs !== null && ageMs < 120_000) {
        return { status: 'seed-in-progress-elsewhere' }
      }
    }
    // Stale in_progress from a killed isolate: allow retry after marking
    await setMeta(gateClient, 'seed_in_progress', '1')
  } finally {
    gateClient.close()
  }

  if (seedPromise) {
    keepAlive(seedPromise)
    return seedPromise
  }

  seedStarted = true
  seedPromise = (async () => {
    try {
      // Partial seeds (e.g. categories without products) break plain INSERT seed
      await wipeIncompleteCatalog()
      const db = useDb()
      await seedDatabase(db)
      const done = createAppLibsqlClient()
      try {
        await setMeta(done, 'seed_complete', '1')
        await setMeta(done, 'seed_in_progress', '0')
      } finally {
        done.close()
      }
      return { status: 'seeded' }
    } catch (error: unknown) {
      const fail = createAppLibsqlClient()
      try {
        await setMeta(fail, 'seed_in_progress', '0')
        await setMeta(
          fail,
          'seed_last_error',
          error instanceof Error ? error.message.slice(0, 500) : String(error).slice(0, 500)
        )
      } catch {
        /* ignore meta write failures */
      } finally {
        fail.close()
      }
      seedPromise = null
      seedStarted = false
      throw error
    }
  })()

  keepAlive(seedPromise)
  seedPromise.catch((error: unknown) => {
    console.error('[nexa] background seed failed:', error instanceof Error ? error.message : error)
  })

  return { status: 'seed-started' }
}

/**
 * @description Legacy name — schema only (does not seed). Safe on the request path.
 * @returns {Promise<{ status: string }>}
 */
export async function ensureDatabaseReady(): Promise<{ status: string }> {
  if (!shouldAutoBootstrap()) return { status: 'skipped-local' }
  await ensureSchemaReady()
  const productsCount = await readProductCount()
  if (productsCount && productsCount > 0) return { status: 'ready-existing-catalog' }
  // Kick seed without awaiting completion
  void startBackgroundSeedIfNeeded()
  return { status: 'schema-ready-seed-pending' }
}

/**
 * @description Health probe — never waits on full seed
 * @returns {Promise<{ ok: boolean, products: number, seed?: string, detail?: string }>}
 */
export async function probeCatalog(): Promise<{
  ok: boolean
  products: number
  seed?: string
  detail?: string
}> {
  try {
    if (shouldAutoBootstrap()) {
      await ensureSchemaReady()
      void startBackgroundSeedIfNeeded()
    }
    const productsCount = (await readProductCount()) ?? 0
    return {
      ok: true,
      products: productsCount,
      seed: productsCount > 0 ? 'complete' : 'pending-or-empty'
    }
  } catch (error: unknown) {
    return {
      ok: false,
      products: 0,
      detail: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * @description Await a running/queued background seed (setup route only)
 * @returns {Promise<{ status: string, products: number }>}
 */
export async function runSeedNow(): Promise<{ status: string; products: number }> {
  await ensureSchemaReady()
  const existing = await readProductCount()
  if (existing && existing > 0) {
    return { status: 'already-seeded', products: existing }
  }
  const started = await startBackgroundSeedIfNeeded()
  if (seedPromise) {
    await seedPromise
  }
  const productsCount = (await readProductCount()) ?? 0
  return { status: started.status === 'seeded' || productsCount > 0 ? 'seeded' : started.status, products: productsCount }
}
