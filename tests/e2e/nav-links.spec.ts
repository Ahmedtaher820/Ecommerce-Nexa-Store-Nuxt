/**
 * @description Crawl storefront header/footer/mobile nav links in EN and AR — assert 200 and no error page
 */
import { expect, test, type Page } from '@playwright/test'

const PUBLIC_PATHS = [
  '/',
  '/shop',
  '/collections',
  '/about',
  '/contact',
  '/faq',
  '/shipping-returns',
  '/privacy',
  '/terms',
  '/search',
  '/login',
  '/register',
  '/cart'
]

/**
 * @description Collect unique internal pathnames from anchor hrefs on the page
 * @param {Page} page
 * @returns {Promise<string[]>}
 */
async function collectInternalHrefs(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const origins = [window.location.origin]
    const hrefs = Array.from(document.querySelectorAll('a[href]'))
      .map((anchor) => (anchor as HTMLAnchorElement).getAttribute('href') || '')
      .filter(Boolean)
      .map((href) => {
        try {
          const url = new URL(href, window.location.origin)
          if (!origins.includes(url.origin)) return ''
          return `${url.pathname}${url.search}`
        } catch {
          return ''
        }
      })
      .filter((href) => href.startsWith('/') && !href.startsWith('//'))
    return Array.from(new Set(hrefs))
  })
}

/**
 * @description Strip locale prefix for comparison against known public routes
 * @param {string} pathname
 * @returns {string}
 */
function stripLocale(pathname: string): string {
  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    return pathname === '/ar' ? '/' : pathname.slice(3) || '/'
  }
  return pathname
}

test.describe('storefront nav link crawl', () => {
  for (const localePrefix of ['', '/ar'] as const) {
    test(`header, footer, and mobile links resolve (${localePrefix || 'en'})`, async ({
      page,
      request
    }) => {
      const home = localePrefix || '/'
      await page.goto(home, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('body')).not.toContainText('404')
      await expect(page.locator('body')).not.toContainText('Page not found')

      // Open mobile drawer so those links are in the DOM
      const menu = page.getByTestId('header-menu')
      if (await menu.isVisible()) {
        await menu.click()
        await page.getByTestId('mobile-nav').waitFor({ state: 'visible' })
      }

      const hrefs = await collectInternalHrefs(page)
      expect(hrefs.length).toBeGreaterThan(8)

      const failures: string[] = []
      for (const href of hrefs) {
        const pathOnly = href.split('?')[0] || href
        const bare = stripLocale(pathOnly)
        // Skip auth-gated account/admin deep links without a session — still hit login/register/cart/public
        if (
          bare.startsWith('/account') ||
          bare.startsWith('/admin') ||
          bare.startsWith('/checkout')
        ) {
          continue
        }
        const res = await request.get(href)
        if (res.status() >= 400) {
          failures.push(`${href} → ${res.status()}`)
          continue
        }
        const html = await res.text()
        if (/Page not found|404 -|Nuxt Error/i.test(html) && !bare.includes('shop')) {
          // soft check: error pages often still return 200 in SPA; assert content
          if (/__nuxt_error|This page could not be found/i.test(html)) {
            failures.push(`${href} → error page body`)
          }
        }
      }
      expect(failures, failures.join('\n')).toEqual([])

      // Explicit public matrix for this locale
      for (const path of PUBLIC_PATHS) {
        const url = localePrefix && path === '/' ? localePrefix : `${localePrefix}${path}`
        const res = await request.get(url)
        expect(res.status(), url).toBeLessThan(400)
        const body = await res.text()
        expect(body, url).not.toMatch(/This page could not be found/i)
      }
    })
  }

  test('collections index and first collection detail work in EN and AR', async ({
    page,
    request
  }) => {
    for (const prefix of ['', '/ar']) {
      const list = `${prefix}/collections`
      const listRes = await request.get(list)
      expect(listRes.status(), list).toBe(200)
      await page.goto(list, { waitUntil: 'domcontentloaded' })
      const card = page.getByTestId('collection-card').first()
      await expect(card).toBeVisible({ timeout: 15000 })
      const href = await card.getAttribute('href')
      expect(href).toBeTruthy()
      const detailRes = await request.get(String(href))
      expect(detailRes.status(), String(href)).toBe(200)
    }
  })
})
