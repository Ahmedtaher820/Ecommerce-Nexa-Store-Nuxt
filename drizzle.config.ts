import { defineConfig } from 'drizzle-kit'

const url = process.env.DATABASE_URL || 'file:./data/nexa.db'
const authToken = process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN

export default defineConfig({
  schema: './server/database/schema.ts',
  out: './server/database/migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url,
    ...(authToken ? { authToken } : {})
  }
})
