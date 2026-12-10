import { beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { mkdirSync, existsSync, unlinkSync } from 'node:fs'
import { execSync } from 'node:child_process'

const dbFile = resolve(process.cwd(), 'data/coupons-service-test.db')

function resetDbFile() {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${dbFile}${suffix}`
    if (existsSync(file)) unlinkSync(file)
  }
}

describe('couponsService.validateAndCalculate', () => {
  beforeAll(() => {
    mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
    resetDbFile()
    process.env.DATABASE_URL = `file:${dbFile}`
  }, 60_000)

  it('applies percent discount and rejects unknown codes', async () => {
    const { closeDb, useDb } = await import('../../server/database/client')
    closeDb()
    execSync('npx drizzle-kit push --force', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()

    const schema = await import('../../server/database/schema')
    const { createId } = await import('../../server/utils/id')
    const { couponsService } = await import('../../server/services/couponsService')
    const db = useDb()

    await db.insert(schema.coupons).values({
      id: createId(),
      code: 'TEST10',
      type: 'percent',
      value: 10,
      minSubtotal: 0,
      isActive: true,
      usageLimit: 100,
      usedCount: 0
    })

    const result = await couponsService.validateAndCalculate('TEST10', 200)
    expect(result.discountTotal).toBe(20)
    expect(result.code).toBe('TEST10')
    await expect(couponsService.validateAndCalculate('NOPE', 100)).rejects.toThrow()
  }, 60_000)
})
