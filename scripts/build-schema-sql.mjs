import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'

const sql = readFileSync('server/database/migrations/0000_init.sql', 'utf8')
const statements = sql
  .split(/-->\s*statement-breakpoint\s*/g)
  .map((s) => s.trim())
  .filter(Boolean)

writeFileSync(
  'server/database/schemaSql.ts',
  `/**
 * @description Embedded Drizzle init SQL for serverless bootstrap (Turso/Vercel)
 */
export const INIT_SCHEMA_STATEMENTS: string[] = ${JSON.stringify(statements, null, 2)}
`
)
console.log('schemaSql statements', statements.length)
copyFileSync('scripts/seed.ts', 'server/database/seedCatalog.ts')
console.log('copied seedCatalog.ts')
