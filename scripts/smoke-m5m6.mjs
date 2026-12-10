/**
 * @description Quick smoke checks for M5/M6 APIs against a running server
 */
const base = process.env.SMOKE_BASE || 'http://127.0.0.1:3001'
const jar = new Map()

function storeCookies(res) {
  const raw = res.headers.getSetCookie?.() || []
  for (const c of raw) {
    const [pair] = c.split(';')
    const eq = pair.indexOf('=')
    if (eq > 0) jar.set(pair.slice(0, eq), pair.slice(eq + 1))
  }
}

function cookieHeader() {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
}

async function req(path, opts = {}) {
  const headers = { ...(opts.headers || {}) }
  if (jar.size) headers.cookie = cookieHeader()
  if (opts.body && !headers['content-type']) headers['content-type'] = 'application/json'
  const res = await fetch(`${base}${path}`, { ...opts, headers })
  storeCookies(res)
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    /* html */
  }
  return { status: res.status, text, json }
}

const results = []

const products = await req('/api/products?pageSize=1')
results.push(['products', products.status, products.json?.data?.[0]?.slug || products.text.slice(0, 80)])

const testimonials = await req('/api/testimonials')
results.push(['testimonials', testimonials.status, Array.isArray(testimonials.json?.data) ? testimonials.json.data.length : 'n/a'])

const suggest = await req('/api/search/suggest?q=li')
results.push(['suggest', suggest.status, suggest.json?.data?.products?.length ?? 'n/a'])

const login = await req('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'customer@nexa.local', password: 'Customer123!' })
})
results.push(['login', login.status, login.json?.data?.email || login.json?.message || login.text.slice(0, 80)])

const productId = products.json?.data?.[0]?.id
const variants = await req(`/api/products/${products.json?.data?.[0]?.slug}`)
const variantId = variants.json?.data?.variants?.[0]?.id
results.push(['productDetail', variants.status, variantId || 'no-variant'])

const cart = await req('/api/cart/items', {
  method: 'POST',
  body: JSON.stringify({ productId, variantId, quantity: 1 })
})
results.push(['cartAdd', cart.status, cart.json?.data?.items?.length ?? cart.json?.message ?? cart.text.slice(0, 80)])

const coupon = await req('/api/coupons/validate', {
  method: 'POST',
  body: JSON.stringify({ code: 'WELCOME10', subtotal: 200 })
})
results.push([
  'coupon',
  coupon.status,
  coupon.json?.data?.discountTotal ?? coupon.json?.message ?? coupon.text.slice(0, 120)
])

const news = await req('/api/newsletter', {
  method: 'POST',
  body: JSON.stringify({ email: `smoke-${Date.now()}@nexa.local`, locale: 'en' })
})
results.push(['newsletter', news.status, news.json?.data?.email || news.json?.message || news.text.slice(0, 80)])

const shop = await req('/shop')
const search = await req('/search?q=linen')
const home = await req('/')
results.push(['pageHome', home.status, home.text.includes('Nexa') ? 'ok' : 'html'])
results.push(['pageShop', shop.status, shop.text.includes('shop') || shop.status === 200 ? 'ok' : 'html'])
results.push(['pageSearch', search.status, 'ok'])

for (const row of results) {
  console.log(row.join('\t'))
}

const failed = results.filter((r) => Number(r[1]) >= 400)
process.exit(failed.length ? 1 : 0)
