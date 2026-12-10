/**
 * @description SEO technical checks: robots, sitemap, canonical, hreflang, admin noindex
 */
import { expect, test } from '@playwright/test'
import { ADMIN, loginUi } from './helpers'

test.describe('SEO technical', () => {
  test('robots.txt disallows private areas and points to sitemap', async ({ request }) => {
    const res = await request.get('/robots.txt')
    expect(res.ok()).toBeTruthy()
    const text = await res.text()
    expect(text).toContain('Disallow: /admin')
    expect(text).toContain('Disallow: /account')
    expect(text).toContain('Disallow: /checkout')
    expect(text).toMatch(/Sitemap:\s*https?:\/\//)
  })

  test('sitemap includes shop and locale variants', async ({ request }) => {
    const res = await request.get('/sitemap.xml')
    expect(res.ok()).toBeTruthy()
    const xml = await res.text()
    expect(xml).toContain('<urlset')
    expect(xml).toContain('/shop')
    expect(xml).toContain('/ar')
  })

  test('public home has hreflang alternates and canonical', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1)
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(1)
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1)
  })

  test('arabic home is rtl with arabic hreflang target', async ({ page }) => {
    await page.goto('/ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    const ar = page.locator('link[rel="alternate"][hreflang="ar"]')
    await expect(ar).toHaveAttribute('href', /\/ar/)
  })

  test('admin pages send noindex', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin')
    const robots = page.locator('meta[name="robots"]')
    await expect(robots.first()).toHaveAttribute('content', /noindex/i)
  })
})
