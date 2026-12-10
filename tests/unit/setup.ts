import { beforeAll, afterAll } from 'vitest'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { closeDb } from '../../server/database/client'

const testDbPath = resolve(process.cwd(), 'data/test-nexa.db')

beforeAll(() => {
  mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
  process.env.DATABASE_URL = `file:${testDbPath}`
  process.env.NUXT_SESSION_PASSWORD = 'test-session-password-at-least-32-characters'
})

afterAll(() => {
  closeDb()
})
