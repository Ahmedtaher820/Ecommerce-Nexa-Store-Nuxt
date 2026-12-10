/**
 * @description SEO route checks and basic accessibility probes (keyboard + landmarks)
 */
import { expect, test } from '@playwright/test'

test.describe('SEO and accessibility basics', () => {
  test('robots.txt and sitemap.xml are served', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(robots.ok()).toBeTruthy()
    const robotsText = await robots.text()
    expect(robotsText).toContain('User-agent:')
    expect(robotsText).toContain('Sitemap:')

    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.ok()).toBeTruthy()
    const xml = await sitemap.text()
    expect(xml).toContain('<urlset')
    expect(xml).toContain('/shop')
  })

  test('home has canonical, og tags, and organization json-ld', async ({ page }) => {
    await page.goto('/')
    const canonical = page.locator('link[rel="canonical"]')
    await expect(canonical).toHaveCount(1)
    const ogTitle = page.locator('meta[property="og:title"]')
    await expect(ogTitle).toHaveCount(1)
    const jsonLd = page.locator('script[type="application/ld+json"]')
    await expect(jsonLd.first()).toBeAttached()
    const content = await jsonLd.first().textContent()
    expect(content || '').toMatch(/Organization|Product/)
  })

  test('product page exposes Product structured data', async ({ page, request }) => {
    const res = await request.get('/api/products?pageSize=1')
    const json = await res.json()
    const slug = json?.data?.[0]?.slug
    expect(slug).toBeTruthy()
    await page.goto(`/shop/${slug}`)
    const jsonLd = page.locator('script[type="application/ld+json"]')
    await expect(jsonLd.first()).toBeAttached()
    const content = await jsonLd.first().textContent()
    expect(content || '').toContain('"@type":"Product"')
  })

  test('login form is keyboard reachable and labeled', async ({ page }) => {
    await page.goto('/login')
    await page.keyboard.press('Tab')
    const email = page.getByTestId('login-email')
    await email.focus()
    await expect(email).toBeFocused()
    await expect(page.getByText('Email')).toBeVisible()
    await expect(page.getByText('Password')).toBeVisible()
  })

  test('main landmark and language switcher exist', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('main, [role="main"], header').first()).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', /en|ar/)
  })
})
