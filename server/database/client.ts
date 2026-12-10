import type { Client } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from './schema'
import * as relations from './relations'
import { createAppLibsqlClient } from './connection'

const fullSchema = { ...schema, ...relations }

let _db: ReturnType<typeof drizzle<typeof fullSchema>> | null = null
let _client: Client | null = null

/**
 * @description Returns a singleton Drizzle DB connected via libSQL (local file or Turso)
 */
export function useDb() {
  if (_db) return _db

  _client = createAppLibsqlClient()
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
