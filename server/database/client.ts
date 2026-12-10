import { createClient, type Client } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import * as schema from './schema'
import * as relations from './relations'

const fullSchema = { ...schema, ...relations }

let _db: ReturnType<typeof drizzle<typeof fullSchema>> | null = null
let _client: Client | null = null

function resolveDbPath(): string {
  const raw = process.env.DATABASE_URL || 'file:./data/nexa.db'
  const path = raw.startsWith('file:') ? raw.slice('file:'.length) : raw
  return resolve(process.cwd(), path)
}

/**
 * @description Returns a singleton Drizzle DB connected via libSQL/SQLite
 */
export function useDb() {
  if (_db) return _db

  const dbPath = resolveDbPath()
  mkdirSync(dirname(dbPath), { recursive: true })

  _client = createClient({ url: `file:${dbPath}` })
  _db = drizzle(_client, { schema: fullSchema })
  return _db
}

/**
 * @description Closes the DB client (tests / scripts)
 */
export function closeDb(): void {
  if (_client) {
    _client.close()
    _client = null
    _db = null
  }
}

export type AppDatabase = ReturnType<typeof useDb>
