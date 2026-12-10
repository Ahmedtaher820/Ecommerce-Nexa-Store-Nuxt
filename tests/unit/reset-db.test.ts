import { afterEach, describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@libsql/client'
import {
  resetDatabase,
  wipeDatabaseViaSql
} from '../../scripts/reset-db'

const dbFile = resolve(process.cwd(), 'data/reset-db-unit.db')

/**
 * @description Best-effort cleanup that tolerates Windows file locks
 * @returns {void}
 */
function cleanupFiles() {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${dbFile}${suffix}`
    if (!existsSync(file)) continue
    try {
      unlinkSync(file)
    } catch {
      // ignore EBUSY — SQL wipe tests do not require unlink
    }
  }
}

afterEach(() => {
  cleanupFiles()
})

describe('reset-db Windows-safe wipe', () => {
  it('wipes all user tables through libsql (EBUSY fallback path)', async () => {
    mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
    cleanupFiles()

    const client = createClient({ url: `file:${dbFile}` })
    await client.execute('CREATE TABLE demo (id TEXT PRIMARY KEY)')
    await client.execute(`INSERT INTO demo (id) VALUES ('a')`)
    client.close()

    const dropped = await wipeDatabaseViaSql(dbFile)
    expect(dropped).toBeGreaterThanOrEqual(1)

    const check = createClient({ url: `file:${dbFile}` })
    const tables = await check.execute(
      `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`
    )
    check.close()
    expect(tables.rows.length).toBe(0)
  })

  it('reports missing when database file does not exist', async () => {
    const missing = resolve(process.cwd(), 'data/reset-db-missing.db')
    try {
      if (existsSync(missing)) unlinkSync(missing)
    } catch {
      /* ignore */
    }
    const result = await resetDatabase(`file:${missing}`)
    expect(result).toBe('missing')
  })

  it('clears a database either by unlink or SQL wipe', async () => {
    mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
    cleanupFiles()
    const client = createClient({ url: `file:${dbFile}` })
    await client.execute('CREATE TABLE demo (id TEXT PRIMARY KEY)')
    client.close()

    const result = await resetDatabase(`file:${dbFile}`)
    expect(['unlinked', 'sql-wipe']).toContain(result)
    if (result === 'unlinked') {
      expect(existsSync(dbFile)).toBe(false)
    } else {
      const check = createClient({ url: `file:${dbFile}` })
      const tables = await check.execute(
        `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`
      )
      check.close()
      expect(tables.rows.length).toBe(0)
    }
  })
})

