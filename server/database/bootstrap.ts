/**
 * @description Idempotent schema + seed bootstrap for cold serverless starts (Turso/Vercel)
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
//#endregion

import { count, sql } from 'drizzle-orm'
import type { Client } from '@libsql/client'
import { products, users } from './schema'
import { INIT_SCHEMA_STATEMENTS } from './schemaSql'
import { seedDatabase } from './seedCatalog'
import { closeDb, useDb } from './client'
import { createAppLibsqlClient, isRemoteDatabaseUrl } from './connection'

let bootstrapPromise: Promise<{ status: string }> | null = null

/**
 * @description Auto schema/seed only on Vercel/Turso (never interfere with local Vitest file DBs)
 * @returns {boolean}
 */
export function shouldAutoBootstrap(): boolean {
  if (process.env.NEXA_AUTO_SEED === '0') return false
  if (process.env.NEXA_AUTO_SEED === '1') return true
  if (process.env.VERCEL === '1' || process.env.VERCEL_ENV) return true
  return isRemoteDatabaseUrl()
}

/**
 * @description Make CREATE statements safe to re-run on an existing Turso DB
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
 * @description Apply embedded schema DDL (IF NOT EXISTS)
 * @param {Client} client
 * @returns {Promise<void>}
 */
async function ensureSchema(client: Client): Promise<void> {
  await client.execute('PRAGMA foreign_keys = OFF')
  try {
    for (const statement of INIT_SCHEMA_STATEMENTS) {
      const ddl = toIdempotentDdl(statement)
      try {
        await client.execute(ddl)
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error)
        // Ignore duplicate-index races; rethrow unexpected errors
        if (!/already exists|duplicate/i.test(message)) {
          throw error
        }
      }
    }
  } finally {
    await client.execute('PRAGMA foreign_keys = ON')
  }
}

/**
 * @description Detect whether catalog rows already exist
 * @returns {Promise<{ products: number, users: number } | null>}
 */
async function readCatalogCounts(): Promise<{ products: number; users: number } | null> {
  try {
    const db = useDb()
    const [productRow] = await db.select({ value: count() }).from(products)
    const [userRow] = await db.select({ value: count() }).from(users)
    return {
      products: Number(productRow?.value ?? 0),
      users: Number(userRow?.value ?? 0)
    }
  } catch {
    return null
  }
}

/**
 * @description Ensure schema exists and seed once when the catalog is empty (never overwrites)
 * @returns {Promise<{ status: string }>}
 */
export async function ensureDatabaseReady(): Promise<{ status: string }> {
  if (!shouldAutoBootstrap()) {
    return { status: 'skipped-local' }
  }
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      const client = createAppLibsqlClient()
      try {
        await ensureSchema(client)
      } finally {
        client.close()
      }

      // Reset singleton so Drizzle reconnects after DDL
      closeDb()

      const counts = await readCatalogCounts()
      if (!counts) {
        // Schema apply may still be racing; try one more DDL pass then recount
        const retryClient = createAppLibsqlClient()
        try {
          await ensureSchema(retryClient)
        } finally {
          retryClient.close()
        }
        closeDb()
      }

      const after = (await readCatalogCounts()) || { products: 0, users: 0 }
      if (after.products > 0) {
        // Populated catalog — never overwrite
        return { status: 'ready-existing-catalog' }
      }

      // Empty catalog (including failed/partial cold-start seed): wipe then seed once
      const wipeClient = createAppLibsqlClient()
      try {
        await wipeClient.execute('PRAGMA foreign_keys = OFF')
        const tables = await wipeClient.execute(
          `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`
        )
        for (const row of tables.rows) {
          const name = String((row as Record<string, unknown>).name ?? row[0] ?? '')
          if (!name) continue
          await wipeClient.execute(`DROP TABLE IF EXISTS "${name.replace(/"/g, '""')}"`)
        }
        await wipeClient.execute('PRAGMA foreign_keys = ON')
      } finally {
        wipeClient.close()
      }

      closeDb()
      const schemaClient = createAppLibsqlClient()
      try {
        await ensureSchema(schemaClient)
      } finally {
        schemaClient.close()
      }
      closeDb()

      const db = useDb()
      await seedDatabase(db)
      return { status: 'seeded' }
    })().catch((error: unknown) => {
      // Allow a later request to retry if this isolate failed mid-bootstrap
      bootstrapPromise = null
      throw error
    })
  }
  return bootstrapPromise
}

/**
 * @description Lightweight health probe used by /api/health
 * @returns {Promise<{ ok: boolean, products: number }>}
 */
export async function probeCatalog(): Promise<{ ok: boolean; products: number; detail?: string }> {
  try {
    await ensureDatabaseReady()
    const db = useDb()
    const [row] = await db.select({ value: sql<number>`count(*)` }).from(products)
    return { ok: true, products: Number(row?.value ?? 0) }
  } catch (error: unknown) {
    return {
      ok: false,
      products: 0,
      detail: error instanceof Error ? error.message : String(error)
    }
  }
}
