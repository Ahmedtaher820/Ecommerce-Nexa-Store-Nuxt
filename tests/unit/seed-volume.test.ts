import { beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { mkdirSync, existsSync, unlinkSync } from 'node:fs'
import { count, eq } from 'drizzle-orm'
import { closeDb, useDb } from '../../server/database/client'
import * as schema from '../../server/database/schema'
import { execSync } from 'node:child_process'

const dbFile = resolve(process.cwd(), 'data/seed-volume-test.db')

function resetDbFile() {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${dbFile}${suffix}`
    if (existsSync(file)) unlinkSync(file)
  }
}

describe('seed volume (spec v2)', () => {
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
    execSync('npx tsx scripts/seed.ts', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()
  }, 120_000)

  it('seeds at least 8 categories and 40 products', async () => {
    const db = useDb()
    const [categoriesRow] = await db.select({ value: count() }).from(schema.categories)
    const [productsRow] = await db.select({ value: count() }).from(schema.products)
    expect(categoriesRow?.value ?? 0).toBeGreaterThanOrEqual(8)
    expect(productsRow?.value ?? 0).toBeGreaterThanOrEqual(40)
  })

  it('seeds RBAC roles including super_admin', async () => {
    const db = useDb()
    const roles = await db.select().from(schema.roles)
    const slugs = roles.map((role) => role.slug)
    expect(slugs).toEqual(expect.arrayContaining(['super_admin', 'admin', 'customer']))
  })

  it('seeds inventory rows for variants', async () => {
    const db = useDb()
    const [variantsRow] = await db.select({ value: count() }).from(schema.productVariants)
    const [inventoryRow] = await db.select({ value: count() }).from(schema.inventory)
    expect(variantsRow?.value ?? 0).toBeGreaterThan(0)
    expect(inventoryRow?.value ?? 0).toBe(variantsRow?.value ?? -1)
  })

  it('seeds shipping methods and coupons', async () => {
    const db = useDb()
    const [shippingRow] = await db.select({ value: count() }).from(schema.shippingMethods)
    const [couponsRow] = await db.select({ value: count() }).from(schema.coupons)
    expect(shippingRow?.value ?? 0).toBeGreaterThanOrEqual(2)
    expect(couponsRow?.value ?? 0).toBeGreaterThanOrEqual(3)
  })

  it('seeds multiple customers', async () => {
    const db = useDb()
    const [customersRow] = await db
      .select({ value: count() })
      .from(schema.users)
      .where(eq(schema.users.role, 'customer'))
    expect(customersRow?.value ?? 0).toBeGreaterThanOrEqual(4)
  })
})
