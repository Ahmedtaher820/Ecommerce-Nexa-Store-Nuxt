import type { APIRequestContext, Page } from '@playwright/test'

export const CUSTOMER = {
  email: 'customer@nexa.local',
  password: 'Customer123!'
}

export const ADMIN = {
  email: 'admin@nexa.local',
  password: process.env.SEED_ADMIN_PASSWORD || 'Admin123!'
}

/**
 * @description Log in through the UI login form
 */
export async function loginUi(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.getByTestId('login-email').fill(email)
  await page.getByTestId('login-password').fill(password)
  await page.getByTestId('login-submit').click()
  await page.waitForURL((url) => !url.pathname.includes('/login'))
}

/**
 * @description Establish a session cookie via API for request helpers
 */
export async function loginApi(request: APIRequestContext, email: string, password: string) {
  const res = await request.post('/api/auth/login', {
    data: { email, password },
    headers: { 'content-type': 'application/json' }
  })
  if (!res.ok()) {
    throw new Error(`login failed ${res.status()} ${await res.text()}`)
  }
  // Ensure cookie jar retained for subsequent request.* calls in this context
  const cookies = await request.storageState()
  if (!cookies.cookies?.length) {
    throw new Error('login succeeded but no cookies stored in APIRequestContext')
  }
  return res.json()
}

/**
 * @description Fetch first product slug from the public catalog
 */
export async function firstProductSlug(request: APIRequestContext): Promise<string> {
  const res = await request.get('/api/products?pageSize=1')
  const json = await res.json()
  const slug = json?.data?.[0]?.slug
  if (!slug) throw new Error('no products seeded')
  return String(slug)
}
