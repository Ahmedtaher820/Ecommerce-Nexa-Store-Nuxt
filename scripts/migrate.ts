import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

const raw = process.env.DATABASE_URL || 'file:./data/nexa.db'
const dbPath = resolve(process.cwd(), raw.startsWith('file:') ? raw.slice(5) : raw)
mkdirSync(dirname(dbPath), { recursive: true })

const client = createClient({ url: `file:${dbPath}` })
const db = drizzle(client)
await migrate(db, { migrationsFolder: resolve(process.cwd(), 'server/database/migrations') })
client.close()
console.log(`Migrated database at ${dbPath}`)
