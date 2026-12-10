/**
 * @description Smoke checks for M7 admin authz + inventory and public pages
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

const home = await req('/')
results.push(['home', home.status])
const arHome = await req('/ar')
results.push(['arHome', arHome.status, arHome.text.includes('dir="rtl"') || arHome.text.includes("dir='rtl'") ? 'rtl' : 'check-html'])

const customerDenied = await req('/api/admin/stats/overview')
results.push(['adminNoAuth', customerDenied.status])

await req('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'customer@nexa.local', password: 'Customer123!' })
})
const customerBlocked = await req('/api/admin/inventory')
results.push(['customerInventory', customerBlocked.status])

jar.clear()
const adminLogin = await req('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'admin@nexa.local', password: process.env.SEED_ADMIN_PASSWORD || 'Admin123!' })
})
results.push(['adminLogin', adminLogin.status, adminLogin.json?.data?.email || adminLogin.json?.message])

const overview = await req('/api/admin/stats/overview')
results.push(['overview', overview.status, overview.json?.data?.kpis ? 'kpis' : 'n/a'])

const inventory = await req('/api/admin/inventory')
results.push(['inventory', inventory.status, Array.isArray(inventory.json?.data) ? inventory.json.data.length : inventory.json?.message])

const variantId = inventory.json?.data?.[0]?.variantId
if (variantId) {
  const adjust = await req(`/api/admin/inventory/${variantId}/adjust`, {
    method: 'PUT',
    body: JSON.stringify({ quantity: Number(inventory.json.data[0].quantity || 0), note: 'smoke noop' })
  })
  results.push(['inventoryAdjust', adjust.status])
} else {
  results.push(['inventoryAdjust', 'skip', 'no-rows'])
}

const reports = await req('/api/admin/review-reports')
results.push(['reviewReports', reports.status])

const adminPage = await req('/admin')
results.push(['adminPage', adminPage.status])

for (const row of results) console.log(row.join('\t'))
const failed = results.filter((r) => typeof r[1] === 'number' && r[1] >= 400 && r[0] !== 'adminNoAuth' && r[0] !== 'customerInventory')
const expectedDeny = results.filter((r) => ['adminNoAuth', 'customerInventory'].includes(r[0]) && Number(r[1]) < 400)
process.exit(failed.length || expectedDeny.length ? 1 : 0)
