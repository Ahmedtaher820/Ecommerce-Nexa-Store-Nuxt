/**
 * @description Drop all user tables via an open libsql client (Turso/local)
 */
import type { Client } from '@libsql/client'

/**
 * @description Drop all non-sqlite tables/views so a fresh schema+seed can run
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

  // Batch drops to cut Turso round-trips
  try {
    await client.batch(
      tables.map((table) => ({
        sql: `DROP TABLE IF EXISTS "${table.replace(/"/g, '""')}"`
      })),
      'write'
    )
  } catch {
    for (const table of tables) {
      await client.execute(`DROP TABLE IF EXISTS "${table.replace(/"/g, '""')}"`)
    }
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
