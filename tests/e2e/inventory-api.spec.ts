/**
 * @description Inventory admin API contract tests via Playwright request
 */
import { expect, test } from '@playwright/test'
import { ADMIN, CUSTOMER, loginApi } from './helpers'

test.describe('Inventory API', () => {
  test('requires authentication', async ({ request }) => {
    const res = await request.get('/api/admin/inventory')
    expect(res.status()).toBe(401)
  })

  test('denies customer role', async ({ request }) => {
    await loginApi(request, CUSTOMER.email, CUSTOMER.password)
    const res = await request.get('/api/admin/inventory')
    expect(res.status()).toBe(403)
  })

  test('admin can list inventory rows', async ({ request }) => {
    await loginApi(request, ADMIN.email, ADMIN.password)
    const res = await request.get('/api/admin/inventory')
    expect(res.status()).toBe(200)
    const json = await res.json()
    expect(Array.isArray(json.data)).toBeTruthy()
    if (json.data.length) {
      expect(json.data[0]).toHaveProperty('variantId')
      expect(json.data[0]).toHaveProperty('quantity')
    }
  })

  test('admin adjust validates body', async ({ request }) => {
    await loginApi(request, ADMIN.email, ADMIN.password)
    const list = await request.get('/api/admin/inventory')
    const rows = (await list.json()).data || []
    test.skip(!rows.length, 'no inventory rows seeded')
    const variantId = rows[0].variantId
    const bad = await request.put(`/api/admin/inventory/${variantId}/adjust`, {
      data: { quantity: -1 }
    })
    expect([400, 422]).toContain(bad.status())

    const ok = await request.put(`/api/admin/inventory/${variantId}/adjust`, {
      data: { quantity: Number(rows[0].quantity || 0), note: 'e2e noop' }
    })
    expect(ok.status()).toBe(200)
  })
})
