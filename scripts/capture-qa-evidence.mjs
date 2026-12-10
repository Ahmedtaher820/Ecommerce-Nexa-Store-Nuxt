/**
 * @description Capture Playwright screenshots into docs/qa-evidence/{desktop,mobile,rtl}
 */
import { chromium } from '@playwright/test'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const base = process.env.SMOKE_BASE || process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3001'
const root = resolve(process.cwd(), 'docs/qa-evidence')
const dirs = ['desktop', 'mobile', 'rtl'].map((d) => resolve(root, d))
for (const d of dirs) mkdirSync(d, { recursive: true })

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
]
const executablePath = chromeCandidates.find((p) => existsSync(p))

const index = []

async function shot(page, folder, name, meta) {
  const file = resolve(root, folder, name)
  await page.screenshot({ path: file, fullPage: false })
  index.push({ file: `${folder}/${name}`, ...meta })
  console.log('saved', folder, name)
}

async function login(page, email, password) {
  await page.goto(`${base}/login`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await page.getByTestId('login-email').fill(email)
  await page.getByTestId('login-password').fill(password)
  await page.getByTestId('login-submit').click()
  await page.waitForTimeout(800)
}

const browser = await chromium.launch({
  headless: true,
  executablePath
})

// Desktop 1440
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const common = { viewport: '1440x900', browser: 'chromium/chrome', scenario: 'desktop' }
  await page.goto(`${base}/`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'desktop', 'landing-1440.png', { ...common, page: 'landing' })
  await page.goto(`${base}/shop`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'desktop', 'shop-1440.png', { ...common, page: 'shop' })
  await page.goto(`${base}/login`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'desktop', 'login-1440.png', { ...common, page: 'login' })
  await login(page, 'admin@nexa.local', process.env.SEED_ADMIN_PASSWORD || 'Admin123!')
  await page.goto(`${base}/admin`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'desktop', 'admin-dashboard-1440.png', { ...common, page: 'admin-dashboard' })
  await page.goto(`${base}/admin/inventory`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'desktop', 'admin-inventory-1440.png', { ...common, page: 'admin-inventory' })
  await page.goto(`${base}/admin/products`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'desktop', 'admin-products-1440.png', { ...common, page: 'admin-products' })
  await page.close()
}

// Mobile 390
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const common = { viewport: '390x844', browser: 'chromium/chrome', scenario: 'mobile' }
  await page.goto(`${base}/`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'mobile', 'landing-390.png', { ...common, page: 'landing' })
  await page.goto(`${base}/shop`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'mobile', 'shop-390.png', { ...common, page: 'shop' })
  await login(page, 'admin@nexa.local', process.env.SEED_ADMIN_PASSWORD || 'Admin123!')
  await page.goto(`${base}/admin`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'mobile', 'admin-dashboard-390.png', { ...common, page: 'admin-dashboard' })
  await page.goto(`${base}/admin/inventory`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'mobile', 'admin-inventory-390.png', { ...common, page: 'admin-inventory' })
  await page.close()
}

// Extra viewports sample (375, 768, 1366, 1920) — landing only
for (const [w, h] of [
  [375, 812],
  [768, 1024],
  [1366, 768],
  [1920, 1080]
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.goto(`${base}/`, { waitUntil: 'networkidle', timeout: 60_000 })
  const folder = w <= 768 ? 'mobile' : 'desktop'
  await shot(page, folder, `landing-${w}.png`, {
    viewport: `${w}x${h}`,
    browser: 'chromium/chrome',
    scenario: 'viewport-matrix',
    page: 'landing'
  })
  await page.close()
}

// RTL Arabic
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const common = { viewport: '1440x900', browser: 'chromium/chrome', scenario: 'rtl-ar' }
  await page.goto(`${base}/ar`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'rtl', 'landing-ar-1440.png', { ...common, page: 'landing-ar' })
  await page.goto(`${base}/ar/shop`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'rtl', 'shop-ar-1440.png', { ...common, page: 'shop-ar' })
  await login(page, 'admin@nexa.local', process.env.SEED_ADMIN_PASSWORD || 'Admin123!')
  await page.goto(`${base}/ar/admin`, { waitUntil: 'networkidle', timeout: 60_000 })
  await shot(page, 'rtl', 'admin-ar-1440.png', { ...common, page: 'admin-ar' })
  await page.goto(`${base}/ar`, { waitUntil: 'networkidle', timeout: 60_000 })
  // mobile rtl nav
  await page.setViewportSize({ width: 390, height: 844 })
  await shot(page, 'rtl', 'landing-ar-390.png', {
    ...common,
    viewport: '390x844',
    page: 'landing-ar-mobile'
  })
  await page.close()
}

await browser.close()

const md = [
  '# QA evidence index',
  '',
  '| File | Page | Viewport | Browser | Scenario |',
  '| --- | --- | --- | --- | --- |',
  ...index.map(
    (row) =>
      `| \`${row.file}\` | ${row.page} | ${row.viewport} | ${row.browser} | ${row.scenario} |`
  ),
  ''
].join('\n')
writeFileSync(resolve(root, 'INDEX.md'), md)
writeFileSync(resolve(root, 'index.json'), JSON.stringify(index, null, 2))
console.log('wrote INDEX.md with', index.length, 'entries')
