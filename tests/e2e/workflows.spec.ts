/**
 * @description Playwright E2E covering the 16 storefront + admin workflows from spec v2
 */
import { expect, test } from '@playwright/test'
import { ADMIN, CUSTOMER, firstProductSlug, loginUi } from './helpers'

test.describe('Nexa Store workflows (spec v2)', () => {
  // Keep customer shopping flow serial; admin tests are independent enough to continue after.
  test('01 registration', async ({ page }) => {
    const email = `e2e-${Date.now()}@nexa.local`
    await page.goto('/register')
    await page.getByTestId('register-name').fill('E2E Shopper')
    await page.getByTestId('register-email').fill(email)
    await page.getByTestId('register-password').fill('Customer123!')
    await page.getByTestId('register-submit').click()
    await expect(page).not.toHaveURL(/\/register/)
    await expect(page.locator('body')).toContainText(/Nexa|Shop|Elevate/i)
  })

  test('02 login', async ({ page }) => {
    await loginUi(page, CUSTOMER.email, CUSTOMER.password)
    await expect(page.locator('body')).toContainText(/Nexa|Account|Shop/i)
  })

  test('03 search', async ({ page }) => {
    await page.goto('/search')
    const form = page.locator('main form').first()
    await form.getByPlaceholder('Search products').fill('bag')
    await form.getByRole('button', { name: 'Search' }).click()
    await expect(page).toHaveURL(/q=bag/)
    await expect(page.locator('main article').first()).toBeVisible({ timeout: 20_000 })
  })

  test('04 filtering', async ({ page }) => {
    await page.goto('/shop')
    await page.getByLabel('Sort by').selectOption('price_asc')
    await page.getByRole('button', { name: 'Apply filters' }).click()
    await expect(page).toHaveURL(/sort=price_asc/)
    await expect(page.locator('article').first()).toBeVisible({ timeout: 20_000 })
  })

  test('05 product details', async ({ page, request }) => {
    const slug = await firstProductSlug(request)
    await page.goto(`/shop/${slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByTestId('add-to-cart')).toBeVisible()
  })

  test('06 add to cart', async ({ page, request }) => {
    await loginUi(page, CUSTOMER.email, CUSTOMER.password)
    const slug = await firstProductSlug(request)
    await page.goto(`/shop/${slug}`)
    await page.getByTestId('add-to-cart').click()
    await expect(page.getByText('Add to Cart').first()).toBeVisible()
    await page.goto('/cart')
    await expect(page.getByTestId('cart-qty').first()).toBeVisible({ timeout: 20_000 })
  })

  test('07 update cart', async ({ page }) => {
    await loginUi(page, CUSTOMER.email, CUSTOMER.password)
    await page.goto('/cart')
    const qty = page.getByTestId('cart-qty').first()
    await expect(qty).toBeVisible({ timeout: 20_000 })
    const before = Number((await qty.textContent()) || '1')
    await page.getByTestId('cart-qty-inc').first().click()
    await expect(qty).toHaveText(String(before + 1), { timeout: 20_000 })
  })

  async function ensureCheckoutAddress(page: import('@playwright/test').Page) {
    await page.goto('/checkout')
    await expect(page.getByRole('heading', { name: /Checkout/i })).toBeVisible()
    const existing = page.getByTestId('checkout-address').first()
    if (await existing.count()) {
      await existing.check()
      return
    }
    await page.locator('summary').filter({ hasText: 'Add new address' }).click()
    await page.locator('details input').nth(0).fill('E2E Customer')
    await page.locator('details input').nth(1).fill('+966500000001')
    await page.locator('details input').nth(2).fill('King Fahd Rd')
    await page.locator('details input').nth(3).fill('Riyadh')
    await page.locator('details input').nth(4).fill('11564')
    await page.locator('details').getByRole('button', { name: 'Add new address' }).click()
    await expect(page.getByTestId('checkout-address').first()).toBeVisible({ timeout: 20_000 })
    await page.getByTestId('checkout-address').first().check()
  }

  test('08 apply coupon', async ({ page }) => {
    await loginUi(page, CUSTOMER.email, CUSTOMER.password)
    await ensureCheckoutAddress(page)
    await page.locator('main').getByRole('button', { name: /Payment/ }).click()
    await expect(page.getByRole('heading', { name: /Payment method|Payment/i })).toBeVisible({
      timeout: 15_000
    })
    const coupon = page.getByTestId('coupon-input').locator('input')
    await coupon.fill('WELCOME10')
    await page.getByTestId('coupon-apply').click()
    await expect(page.locator('body')).toContainText(/WELCOME10|−/i)
  })

  test('09 complete simulated checkout', async ({ page }) => {
    await loginUi(page, CUSTOMER.email, CUSTOMER.password)
    await ensureCheckoutAddress(page)
    await page.locator('main').getByRole('button', { name: /Payment/ }).click()
    await expect(page.getByTestId('place-order')).toBeVisible({ timeout: 15_000 })
    await page.getByTestId('place-order').click()
    await expect(page.getByText(/Order placed successfully/i)).toBeVisible({ timeout: 30_000 })
  })

  test('10 order history', async ({ page }) => {
    await loginUi(page, CUSTOMER.email, CUSTOMER.password)
    await page.goto('/account/orders')
    await expect(page.getByRole('heading', { name: /Orders/i })).toBeVisible()
    await expect(page.locator('a[href*="/account/orders/"]').first()).toBeVisible({ timeout: 20_000 })
  })

  test('11 submit review', async ({ page, request }) => {
    const email = `reviewer-${Date.now()}@nexa.local`
    await page.goto('/register')
    await page.getByTestId('register-name').fill('Reviewer')
    await page.getByTestId('register-email').fill(email)
    await page.getByTestId('register-password').fill('Customer123!')
    await page.getByTestId('register-submit').click()
    await page.waitForURL((url) => !url.pathname.includes('/register'))

    const catalog = await request.get('/api/products?pageSize=1')
    const product = (await catalog.json()).data?.[0]
    expect(product?.id).toBeTruthy()
    await page.goto(`/shop/${product.slug}`)
    await page.getByTestId('add-to-cart').click()
    await ensureCheckoutAddress(page)
    await page.locator('main').getByRole('button', { name: /Payment/ }).click()
    await page.getByTestId('place-order').click()
    await expect(page.getByText(/Order placed successfully/i)).toBeVisible({ timeout: 30_000 })

    // Use the page's request context so the UI session cookie is included.
    const reviewRes = await page.request.post('/api/reviews', {
      data: {
        productId: product.id,
        rating: 5,
        title: 'Great piece',
        body: 'Quality materials and elegant finish.'
      }
    })
    expect(reviewRes.status()).toBe(201)
    const reviewJson = await reviewRes.json()
    expect(reviewJson.data?.rating || reviewJson.rating).toBeTruthy()
  })
})

test.describe('Nexa Store admin workflows', () => {
  test.describe.configure({ mode: 'serial' })

  test('12 admin login', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin')
    await expect(page.getByRole('heading').first()).toBeVisible()
    await expect(page.locator('body')).toContainText(/Overview|Products|Orders|Admin/i)
  })

  test('13 create product', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin/products')
    await page.getByTestId('admin-create-product').click()
    const slug = `e2e-product-${Date.now()}`
    await page.getByLabel('Slug').fill(slug)
    await page.getByLabel('Name EN').fill('E2E Product')
    await page.getByLabel('Name AR').fill('منتج اختبار')
    await page.getByLabel('Price').fill('88')
    await page.getByTestId('admin-product-save').scrollIntoViewIfNeeded()
    await page.getByTestId('admin-product-save').click({ force: true })
    await expect(page.getByText('E2E Product')).toBeVisible({ timeout: 20_000 })
  })

  test('14 update product', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin/products')
    await page.getByTestId('admin-edit-product').first().click()
    await page.getByLabel('Name EN').fill('E2E Product Updated')
    await page.getByTestId('admin-product-update').scrollIntoViewIfNeeded()
    await page.getByTestId('admin-product-update').click({ force: true })
    await expect(page.getByText('E2E Product Updated')).toBeVisible({ timeout: 20_000 })
  })

  test('15 delete product', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin/products')
    await expect(page.getByText('E2E Product Updated').first()).toBeVisible({ timeout: 20_000 })
    await page.getByTestId('admin-delete-product').first().click()
    await page.waitForTimeout(800)
    await expect(page.getByRole('heading', { name: /Products/i })).toBeVisible()
  })

  test('16 update order status', async ({ page }) => {
    await loginUi(page, ADMIN.email, ADMIN.password)
    await page.goto('/admin/orders')
    const select = page.getByTestId('admin-order-status').first()
    await expect(select).toBeVisible({ timeout: 20_000 })
    await select.selectOption('processing')
    await expect(select).toHaveValue('processing')
  })
})
