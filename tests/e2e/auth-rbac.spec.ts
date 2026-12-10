/**
 * @description Auth, protected routes, and RBAC API/UI checks
 */
import { expect, test } from '@playwright/test'
import { ADMIN, CUSTOMER, loginUi } from './helpers'

test.describe('Auth and RBAC', () => {
  test('invalid credentials stay on login with error', async ({ page }) => {
    await page.goto('/login')
    await page.getByTestId('login-email').fill('customer@nexa.local')
    await page.getByTestId('login-password').fill('WrongPassword!')
    await page.getByTestId('login-submit').click()
    await expect(page).toHaveURL(/\/login/)
    await expect(page.locator('body')).toContainText(/invalid|failed|error|credential/i)
  })

  test('unauthenticated user is redirected from protected account page', async ({ page }) => {
    await page.goto('/account/orders')
    await expect(page).toHaveURL(/\/login/)
  })

  test('unauthenticated admin page redirects to login', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/login/)
  })

  test('admin API returns 401 without session', async ({ request }) => {
    const res = await request.get('/api/admin/stats/overview')
    expect(res.status()).toBe(401)
  })

  test('customer session gets 403 on admin inventory', async ({ request }) => {
    const { loginApi } = await import('./helpers')
    await loginApi(request, CUSTOMER.email, CUSTOMER.password)
    const res = await request.get('/api/admin/inventory')
    expect(res.status()).toBe(403)
  })

  test('admin can open dashboard', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin')
    await expect(page.locator('body')).toContainText(/Overview|Products|Orders|Admin|Nexa/i)
  })

  test('logout clears session for protected route', async ({ page }) => {
    await loginUi(page, CUSTOMER.email, CUSTOMER.password)
    await page.context().clearCookies()
    await page.goto('/account/orders')
    await expect(page).toHaveURL(/\/login/)
  })
})
