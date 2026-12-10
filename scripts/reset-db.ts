import { existsSync, unlinkSync } from 'node:fs'
import type { Client } from '@libsql/client'
import {
  createAppLibsqlClient,
  getDatabaseUrl,
  isRemoteDatabaseUrl,
  resolveLocalDbPath
} from '../server/database/connection'

/**
 * @description Resolve SQLite file path from a local DATABASE_URL
 * @param {string} [databaseUrl]
 * @returns {string}
 */
export function resolveDbPath(databaseUrl = getDatabaseUrl()): string {
  return resolveLocalDbPath(databaseUrl)
}

/**
 * @description Attempt to unlink the SQLite file and sidecars (fails with EBUSY on Windows when locked)
 * @param {string} dbPath
 * @returns {boolean} true when files were removed (or did not exist)
 */
export function tryUnlinkDatabase(dbPath: string): boolean {
  try {
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      const file = `${dbPath}${suffix}`
      if (existsSync(file)) unlinkSync(file)
    }
    return true
  } catch (error: unknown) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: string }).code)
        : ''
    if (code === 'EBUSY' || code === 'EPERM') {
      return false
    }
    throw error
  }
}

/**
 * @description Drop all user tables via an open libsql client
 * @param {Client} client
 * @returns {Promise<number>} number of tables dropped
 */
export async function wipeDatabaseViaClient(client: Client): Promise<number> {
  await client.execute('PRAGMA foreign_keys = OFF')
  const result = await client.execute(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`
  )
  const tables = result.rows
    .map((row) => {
      const record = row as Record<string, unknown>
      return String(record.name ?? record[0] ?? '')
    })
    .filter(Boolean)

  for (const table of tables) {
    await client.execute(`DROP TABLE IF EXISTS "${table.replace(/"/g, '""')}"`)
  }

  const leftovers = await client.execute(
    `SELECT name, type FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'`
  )
  for (const row of leftovers.rows) {
    const record = row as Record<string, unknown>
    const name = String(record.name ?? record[0] ?? '')
    const type = String(record.type ?? record[1] ?? '')
    if (!name) continue
    if (type === 'view') {
      await client.execute(`DROP VIEW IF EXISTS "${name.replace(/"/g, '""')}"`)
    }
  }

  await client.execute('PRAGMA foreign_keys = ON')
  try {
    await client.execute('VACUUM')
  } catch {
    // VACUUM can fail under concurrent readers; tables are already gone.
  }
  return tables.length
}

/**
 * @description Drop all user tables via libsql for a local file path (EBUSY fallback)
 * @param {string} dbPath
 * @returns {Promise<number>} number of tables dropped
 */
export async function wipeDatabaseViaSql(dbPath: string): Promise<number> {
  const client = createAppLibsqlClient(`file:${dbPath}`)
  try {
    return await wipeDatabaseViaClient(client)
  } finally {
    client.close()
  }
}

/**
 * @description Reset DB for reseeding — local file unlink/SQL wipe, or remote Turso SQL wipe
 * @param {string} [databaseUrl]
 * @returns {Promise<'missing' | 'unlinked' | 'sql-wipe'>}
 */
export async function resetDatabase(
  databaseUrl = getDatabaseUrl()
): Promise<'missing' | 'unlinked' | 'sql-wipe'> {
  if (isRemoteDatabaseUrl(databaseUrl)) {
    const client = createAppLibsqlClient(databaseUrl)
    try {
      const dropped = await wipeDatabaseViaClient(client)
      console.log(
        `Reset remote database via SQL wipe (${dropped} tables dropped) at ${databaseUrl}`
      )
      return 'sql-wipe'
    } finally {
      client.close()
    }
  }

  const dbPath = resolveDbPath(databaseUrl)

  if (!existsSync(dbPath)) {
    console.log(`No existing database at ${dbPath} — nothing to reset`)
    return 'missing'
  }

  if (tryUnlinkDatabase(dbPath)) {
    console.log(`Reset database files for ${dbPath}`)
    return 'unlinked'
  }

  try {
    const dropped = await wipeDatabaseViaSql(dbPath)
    console.log(
      `Reset database via SQL wipe (${dropped} tables dropped) at ${dbPath} — file was locked (EBUSY); unlink skipped.`
    )
    return 'sql-wipe'
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(
      `Could not reset database at ${dbPath}. Close any process using it (npm run dev / preview) and retry.\n${message}`
    )
  }
}

async function main(): Promise<void> {
  try {
    await resetDatabase()
  } catch (error: unknown) {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  }
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('reset-db.ts') || process.argv[1].endsWith('reset-db.js'))

if (isDirectRun) {
  main().catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
}
