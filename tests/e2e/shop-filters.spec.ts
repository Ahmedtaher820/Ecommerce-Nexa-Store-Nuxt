import { expect, test } from '@playwright/test'

/**
 * @description Assert shop filters change the result list + count (EN + AR)
 */
test.describe('shop filters', () => {
  test('category filter updates URL, count, and grid (EN)', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.getByTestId('shop-result-count')).toBeVisible()

    const beforeText = await page.getByTestId('shop-result-count').innerText()
    const beforeTotal = Number(beforeText.replace(/[^\d]/g, ''))
    expect(beforeTotal).toBeGreaterThan(0)

    const category = page.locator('[data-testid="product-filters"] select').nth(0)
    await category.selectOption({ index: 1 })
    await page.getByTestId('filter-apply').click()

    await expect(page).toHaveURL(/categoryId=/)
    await expect(page.getByTestId('shop-result-count')).not.toHaveText(beforeText)

    const afterText = await page.getByTestId('shop-result-count').innerText()
    const afterTotal = Number(afterText.replace(/[^\d]/g, ''))
    const cards = page.getByTestId('shop-product-grid').locator('article')
    await expect(cards.first()).toBeVisible()
    const visible = await cards.count()
    expect(visible).toBe(Math.min(afterTotal, 9))
    expect(afterTotal).toBeLessThan(beforeTotal)
  })

  test('price range + sort sync via SSR query reload', async ({ page }) => {
    await page.goto('/shop?sort=price_asc&minPrice=50&maxPrice=150')
    await expect(page.getByTestId('shop-result-count')).toBeVisible()
    const countText = await page.getByTestId('shop-result-count').innerText()
    const total = Number(countText.replace(/[^\d]/g, ''))
    expect(total).toBeGreaterThan(0)

    const api = await page.request.get('/api/products?sort=price_asc&minPrice=50&maxPrice=150&pageSize=9')
    expect(api.ok()).toBeTruthy()
    const body = await api.json()
    expect(body.meta.total).toBe(total)
    expect(body.data.length).toBe(Math.min(total, 9))
  })

  test('rating, brand, availability, clear filters', async ({ page }) => {
    await page.goto('/shop')
    const baseline = await page.getByTestId('shop-result-count').innerText()

    // selects: 0 category, 1 brand, 2 sort, 3 rating, 4 availability
    await page.locator('[data-testid="product-filters"] select').nth(3).selectOption('4')
    await page.getByTestId('filter-apply').click()
    await expect(page).toHaveURL(/minRating=4/)
    await expect(page.getByTestId('shop-result-count')).toBeVisible()

    const brandSelect = page.locator('[data-testid="product-filters"] select').nth(1)
    const brandOptions = await brandSelect.locator('option').count()
    if (brandOptions > 1) {
      await brandSelect.selectOption({ index: 1 })
      await page.getByTestId('filter-apply').click()
      await expect(page).toHaveURL(/brand=/)
    }

    await page.locator('[data-testid="product-filters"] select').nth(4).selectOption('in_stock')
    await page.getByTestId('filter-apply').click()
    await expect(page).toHaveURL(/availability=in_stock/)

    await page.getByTestId('clear-filters').click()
    await expect(page).not.toHaveURL(/minRating=|brand=|availability=/)
    await expect(page.getByTestId('shop-result-count')).toHaveText(baseline)
  })

  test('AR shop filters + pagination query sync', async ({ page }) => {
    await page.goto('/ar/shop')
    await expect(page.getByTestId('shop-result-count')).toBeVisible()
    const before = await page.getByTestId('shop-result-count').innerText()

    await page.locator('[data-testid="product-filters"] select').nth(0).selectOption({ index: 1 })
    await page.getByTestId('filter-apply').click()
    await expect(page).toHaveURL(/\/ar\/shop\?.*categoryId=/)
    await expect(page.getByTestId('shop-result-count')).not.toHaveText(before)

    const totalText = await page.getByTestId('shop-result-count').innerText()
    const total = Number(totalText.replace(/[^\d]/g, ''))
    if (total > 9) {
      await page.getByRole('button', { name: '2' }).click()
      await expect(page).toHaveURL(/page=2/)
      await expect(page.getByTestId('shop-product-grid').locator('article').first()).toBeVisible()
    }
  })

  test('mobile filter drawer applies filters', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/shop')
    const before = await page.getByTestId('shop-result-count').innerText()

    await page.getByTestId('open-mobile-filters').click()
    const drawerForm = page.locator('[role="dialog"] [data-testid="product-filters"]')
    await expect(drawerForm).toBeVisible()
    await drawerForm.locator('select').nth(0).selectOption({ index: 1 })
    await drawerForm.getByTestId('filter-apply').click()

    await expect(page).toHaveURL(/categoryId=/)
    await expect(page.getByTestId('shop-result-count')).not.toHaveText(before)
  })
})
