/**
 * @description axe-core accessibility scans on key public and interactive pages
 */
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { ADMIN, loginUi } from './helpers'

async function expectNoCritical(page: import('@playwright/test').Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  const critical = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  if (critical.length) {
    console.log(
      `[axe:${label}]`,
      critical.map((v) => `${v.id}:${v.impact}:${v.nodes.length}`).join(', ')
    )
  }
  // Fail only on critical impact to keep suite actionable; serious logged above
  expect(critical.filter((v) => v.impact === 'critical'), `${label} critical a11y`).toEqual([])
  return results
}

test.describe('axe-core accessibility', () => {
  test('home', async ({ page }) => {
    await page.goto('/')
    await expectNoCritical(page, 'home')
  })

  test('shop listing', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectNoCritical(page, 'shop')
  })

  test('login form', async ({ page }) => {
    await page.goto('/login')
    await expectNoCritical(page, 'login')
  })

  test('arabic home rtl', async ({ page }) => {
    await page.goto('/ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expectNoCritical(page, 'ar-home')
  })

  test('admin dashboard (authenticated)', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin')
    await expectNoCritical(page, 'admin')
  })
})
