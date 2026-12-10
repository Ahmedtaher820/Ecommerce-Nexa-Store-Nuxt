import { existsSync, mkdirSync, unlinkSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const raw = process.env.DATABASE_URL || 'file:./data/nexa.db'
const dbPath = resolve(process.cwd(), raw.startsWith('file:') ? raw.slice(5) : raw)
mkdirSync(dirname(dbPath), { recursive: true })

for (const suffix of ['', '-wal', '-shm', '-journal']) {
  const file = `${dbPath}${suffix}`
  if (existsSync(file)) unlinkSync(file)
}

console.log(`Reset database files for ${dbPath}`)
