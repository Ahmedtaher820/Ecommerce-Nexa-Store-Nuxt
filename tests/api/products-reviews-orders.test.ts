/**
 * @description API-level tests for products list/detail, reviews, and order placement
 */
import { beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { mkdirSync, existsSync, unlinkSync } from 'node:fs'
import { execSync } from 'node:child_process'

const dbFile = resolve(process.cwd(), 'data/api-products-orders-test.db')

function resetDbFile() {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${dbFile}${suffix}`
    if (existsSync(file)) unlinkSync(file)
  }
}

describe('API products / reviews / orders', () => {
  beforeAll(() => {
    mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
    resetDbFile()
    process.env.DATABASE_URL = `file:${dbFile}`
    process.env.NUXT_SESSION_PASSWORD = 'test-session-password-at-least-32-characters'
  }, 60_000)

  it('lists products, posts a review after purchase, and creates an order', async () => {
    const { closeDb, useDb } = await import('../../server/database/client')
    closeDb()
    execSync('npx drizzle-kit push --force', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()
    execSync('npx tsx scripts/seed.ts', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()

    const { authService } = await import('../../server/services/authService')
    const { productsService } = await import('../../server/services/productsService')
    const { cartService } = await import('../../server/services/cartService')
    const { ordersService } = await import('../../server/services/ordersService')
    const { reviewsService } = await import('../../server/services/reviewsService')
    const { addressesRepository } = await import('../../server/repositories/addressesRepository')

    const user = await authService.register({
      email: `orders-${Date.now()}@nexa.local`,
      password: 'Customer123!',
      fullName: 'Orders Tester'
    })

    const catalog = await productsService.list({ page: 1, pageSize: 12 })
    expect(catalog.items.length).toBeGreaterThan(0)

    let product = catalog.items[0]!
    let detail = await productsService.getBySlug(product.slug)
    let stocked = detail.variants?.find((variant) => Number(variant.stock) > 0)

    if (!stocked) {
      for (const candidate of catalog.items.slice(1)) {
        const candidateDetail = await productsService.getBySlug(candidate.slug)
        const candidateStock = candidateDetail.variants?.find(
          (variant) => Number(variant.stock) > 0
        )
        if (candidateStock) {
          product = candidate
          detail = candidateDetail
          stocked = candidateStock
          break
        }
      }
    }

    expect(detail.slug).toBe(product.slug)
    expect(stocked?.id).toBeTruthy()

    await cartService.addItem(user.id, {
      productId: product.id,
      variantId: stocked!.id,
      quantity: 1
    })

    const address = await addressesRepository.create(user.id, {
      label: 'home',
      fullName: 'Orders Tester',
      phone: '+966500000010',
      line1: 'Test Street 1',
      city: 'Riyadh',
      postalCode: '11564',
      country: 'SA',
      isDefault: true
    })

    const order = await ordersService.checkout(user.id, {
      addressId: address.id,
      shippingMethod: 'standard',
      paymentMethod: 'simulated_cod',
      couponCode: 'WELCOME10'
    })
    expect(order!.orderNumber || order!.id).toBeTruthy()
    expect(Number(order!.grandTotal)).toBeGreaterThan(0)

    const review = await reviewsService.create(user.id, {
      productId: product.id,
      rating: 5,
      title: 'Loved it',
      body: 'Excellent quality and packaging.'
    })
    expect(review.rating).toBe(5)

    const related = await productsService.related(product.slug)
    expect(Array.isArray(related)).toBe(true)
  }, 180_000)
})
