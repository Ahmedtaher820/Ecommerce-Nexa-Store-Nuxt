/**
 * @description API-level tests for auth, cart, coupon, and checkout flows
 */
import { beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { mkdirSync, existsSync, unlinkSync } from 'node:fs'
import { execSync } from 'node:child_process'

const dbFile = resolve(process.cwd(), 'data/api-auth-cart-test.db')

function resetDbFile() {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${dbFile}${suffix}`
    if (existsSync(file)) unlinkSync(file)
  }
}

describe('API auth / cart / coupon / checkout services', () => {
  beforeAll(() => {
    mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
    resetDbFile()
    process.env.DATABASE_URL = `file:${dbFile}`
    process.env.NUXT_SESSION_PASSWORD = 'test-session-password-at-least-32-characters'
  }, 60_000)

  it('registers, carts, validates coupon, and checks permissions', async () => {
    const { closeDb, useDb } = await import('../../server/database/client')
    closeDb()
    execSync('npx drizzle-kit push --force', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()

    // Minimal seed: roles + one product/variant + coupon via seed script pieces
    execSync('npx tsx scripts/seed.ts', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()

    const { authService } = await import('../../server/services/authService')
    const { cartService } = await import('../../server/services/cartService')
    const { couponsService } = await import('../../server/services/couponsService')
    const { productsService } = await import('../../server/services/productsService')
    const { getPermissionsForRole, assertPermission } = await import('../../server/utils/auth')
    const { PERMISSIONS } = await import('../../server/constants/permissions')

    const user = await authService.register({
      email: `api-${Date.now()}@nexa.local`,
      password: 'Customer123!',
      fullName: 'API Tester'
    })
    expect(user.role).toBe('customer')

    const loggedIn = await authService.login({
      email: user.email,
      password: 'Customer123!'
    })
    expect(loggedIn.id).toBe(user.id)

    const catalog = await productsService.list({ page: 1, pageSize: 1 })
    expect(catalog.items.length).toBeGreaterThan(0)
    const product = catalog.items[0]!
    const detail = await productsService.getBySlug(product.slug)
    const variantId = detail.variants?.[0]?.id

    const cart = await cartService.addItem(user.id, {
      productId: product.id,
      variantId,
      quantity: 1
    })
    expect(cart?.items?.length).toBeGreaterThan(0)

    const updated = await cartService.updateQuantity(user.id, cart!.items[0]!.id, 2)
    expect(updated?.items?.[0]?.quantity).toBe(2)

    const discount = await couponsService.validateAndCalculate('WELCOME10', 200)
    expect(discount.discountTotal).toBe(20)

    const adminKeys = await getPermissionsForRole('admin')
    expect(() => assertPermission(adminKeys, PERMISSIONS.PRODUCTS_MANAGE)).not.toThrow()
    const customerKeys = await getPermissionsForRole('customer')
    expect(() => assertPermission(customerKeys, PERMISSIONS.ORDERS_MANAGE)).toThrow()
  }, 120_000)
})
