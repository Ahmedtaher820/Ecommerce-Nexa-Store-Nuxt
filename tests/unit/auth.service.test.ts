import { beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { mkdirSync, existsSync, unlinkSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { closeDb, useDb } from '../../server/database/client'
import { authService } from '../../server/services/authService'

const dbFile = resolve(process.cwd(), 'data/auth-service-test.db')

function resetDbFile() {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${dbFile}${suffix}`
    if (existsSync(file)) unlinkSync(file)
  }
}

describe('authService', () => {
  beforeAll(() => {
    mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
    resetDbFile()
    process.env.DATABASE_URL = `file:${dbFile}`
    closeDb()
    execSync('npx drizzle-kit push --force', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()
  }, 60_000)

  it('registers and logs in a customer', async () => {
    const registered = await authService.register({
      email: 'new.user@nexa.local',
      password: 'Customer123!',
      fullName: 'New User'
    })
    expect(registered.role).toBe('customer')
    expect(registered.email).toBe('new.user@nexa.local')

    const loggedIn = await authService.login({
      email: 'new.user@nexa.local',
      password: 'Customer123!'
    })
    expect(loggedIn.id).toBe(registered.id)
  })

  it('rejects duplicate email registration', async () => {
    await expect(
      authService.register({
        email: 'new.user@nexa.local',
        password: 'Customer123!',
        fullName: 'Dup'
      })
    ).rejects.toThrow()
  })

  it('rejects invalid login', async () => {
    await expect(
      authService.login({ email: 'new.user@nexa.local', password: 'wrong-pass' })
    ).rejects.toThrow()
  })
})
