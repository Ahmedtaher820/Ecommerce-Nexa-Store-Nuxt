/**
 * @description Capture polished portfolio screenshots for Nexa Store media pack
 */
import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.SMOKE_BASE || 'http://127.0.0.1:3001'
const OUT = process.env.NEXA_MEDIA_OUT
if (!OUT) throw new Error('NEXA_MEDIA_OUT is required')
fs.mkdirSync(OUT, { recursive: true })

const chrome =
  process.env.CHROME_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} email
 * @param {string} password
 */
async function login(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.getByTestId('login-email').waitFor({ state: 'visible', timeout: 30000 })
  await page.getByTestId('login-email').fill(email)
  await page.getByTestId('login-password').fill(password)
  await page.getByTestId('login-submit').click()
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 30000 })
}

/**
 * @param {import('@playwright/test').Page} page
 */
async function logout(page) {
  await page.request.post(`${BASE}/api/auth/logout`).catch(() => {})
  await page.context().clearCookies()
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} file
 */
async function shot(page, file) {
  const dest = path.join(OUT, file)
  await page.waitForTimeout(500)
  await page.screenshot({ path: dest, fullPage: false })
  const stat = fs.statSync(dest)
  console.log(`saved ${file} (${stat.size} bytes)`)
}

const browser = await chromium.launch({
  headless: true,
  executablePath: chrome
})
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1
})
const page = await context.newPage()

// Home hero
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('text=Nexa')
await shot(page, 'home-hero-desktop-1440.png')

// Shop with filters
await page.goto(`${BASE}/shop?sort=price_asc&minPrice=40&maxPrice=220&minRating=4`, {
  waitUntil: 'networkidle',
  timeout: 60000
})
await page.waitForSelector('[data-testid="shop-product-grid"] article')
await shot(page, 'shop-filters-desktop-1440.png')

// Product detail
const products = await (await page.request.get(`${BASE}/api/products?pageSize=1&sort=rating`)).json()
const slug = products.data?.[0]?.slug
if (!slug) throw new Error('No product slug for detail shot')
await page.goto(`${BASE}/shop/${slug}`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('h1, .heading-display')
await shot(page, 'product-detail-desktop-1440.png')

// Customer cart + checkout
await logout(page)
await login(page, 'customer@nexa.local', 'Customer123!')
await page.goto(`${BASE}/shop/${slug}`, { waitUntil: 'networkidle', timeout: 60000 })
const addBtn = page.getByRole('button', { name: /add to cart|أضف إلى السلة/i }).first()
await addBtn.waitFor({ state: 'visible', timeout: 15000 })
await addBtn.click()
await page.waitForTimeout(1000)
await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('text=/Your Cart|سلتك|Cashmere|Subtotal/i')
await shot(page, 'cart-desktop-1440.png')
await page.goto(`${BASE}/checkout`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(800)
await shot(page, 'checkout-desktop-1440.png')

// Admin dashboard
await logout(page)
await login(page, 'admin@nexa.local', process.env.SEED_ADMIN_PASSWORD || 'Admin123!')
await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('text=/dashboard|overview|orders|revenue|لوحة/i', { timeout: 30000 })
await page.waitForTimeout(800)
await shot(page, 'admin-dashboard-desktop-1440.png')

// Arabic RTL shop
await page.goto(`${BASE}/ar/shop?sort=rating`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('[data-testid="shop-product-grid"] article')
await shot(page, 'shop-rtl-arabic-desktop-1440.png')

// Mobile shots
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 60000 })
await shot(page, 'home-hero-mobile-390.png')
await page.goto(`${BASE}/shop`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('article, [data-testid="shop-result-count"]')
await shot(page, 'shop-mobile-390.png')

await browser.close()
console.log(`done → ${OUT}`)
