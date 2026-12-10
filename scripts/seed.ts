/**
 * @description CLI entry: seed the configured DATABASE_URL (local file or Turso)
 */
import { resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from '../server/database/schema'
import {
  createAppLibsqlClient,
  getDatabaseUrl,
  isRemoteDatabaseUrl
} from '../server/database/connection'
import { seedDatabase } from '../server/database/seedCatalog'

/**
 * @description Load .env key/value pairs into process.env when missing
 * @returns {void}
 */
function loadDotEnv() {
  const envPath = resolve(process.cwd(), '.env')
  if (!existsSync(envPath)) return
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx)
    const value = trimmed.slice(idx + 1)
    if (!process.env[key]) process.env[key] = value
  }
}

loadDotEnv()

const databaseUrl = getDatabaseUrl()
const client = createAppLibsqlClient(databaseUrl)
const db = drizzle(client, { schema })

seedDatabase(db)
  .then(() => {
    console.log(
      isRemoteDatabaseUrl(databaseUrl)
        ? `Seed finished against remote: ${databaseUrl}`
        : `Seed finished against local: ${databaseUrl}`
    )
    client.close()
    process.exit(0)
  })
  .catch((error: unknown) => {
    console.error(error)
    client.close()
    process.exit(1)
  })
