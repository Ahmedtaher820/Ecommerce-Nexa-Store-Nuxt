import { resolve } from 'node:path'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'
import { createAppLibsqlClient, getDatabaseUrl, isRemoteDatabaseUrl } from '../server/database/connection'

const databaseUrl = getDatabaseUrl()
const client = createAppLibsqlClient(databaseUrl)
const db = drizzle(client)
await migrate(db, { migrationsFolder: resolve(process.cwd(), 'server/database/migrations') })
client.close()
console.log(
  isRemoteDatabaseUrl(databaseUrl)
    ? `Migrated remote database at ${databaseUrl}`
    : `Migrated database at ${databaseUrl}`
)
