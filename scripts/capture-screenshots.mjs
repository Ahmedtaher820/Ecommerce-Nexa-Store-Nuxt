/**
 * @description Capture EN/AR storefront + admin screenshots via Chrome/Edge headless
 */
import { spawn } from 'node:child_process'
import { mkdirSync, existsSync, writeFileSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'

const base = process.env.SMOKE_BASE || 'http://127.0.0.1:3001'
const outDir = resolve(process.cwd(), 'docs/screenshots')
const publicDir = existsSync(resolve(process.cwd(), '.output/public'))
  ? resolve(process.cwd(), '.output/public')
  : resolve(process.cwd(), 'public')
mkdirSync(outDir, { recursive: true })
mkdirSync(publicDir, { recursive: true })

const chrome = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
].find((p) => existsSync(p))

if (!chrome) {
  console.error('No Chrome/Edge found')
  process.exit(1)
}

function runChrome(url, outFile) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(
      chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--window-size=1440,900',
        `--screenshot=${outFile}`,
        url
      ],
      { stdio: 'ignore' }
    )
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error(`timeout ${url}`))
    }, 45000)
    child.on('error', (err) => {
      clearTimeout(timer)
      reject(err)
    })
    child.on('exit', (code) => {
      clearTimeout(timer)
      if (code === 0 && existsSync(outFile)) resolvePromise(outFile)
      else reject(new Error(`chrome exit ${code} for ${url}`))
    })
  })
}

async function authedHtml(path) {
  const loginRes = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@nexa.local',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin123!'
    })
  })
  const setCookie = loginRes.headers.getSetCookie?.() || []
  const cookie = setCookie.map((c) => c.split(';')[0]).join('; ')
  const res = await fetch(`${base}${path}`, { headers: { cookie } })
  let html = await res.text()
  if (!html.includes('<base ')) {
    html = html.replace('<head>', `<head><base href="${base}/">`)
  }
  return html
}

const publicShots = [
  ['storefront-en.png', `${base}/`],
  ['storefront-ar.png', `${base}/ar`],
  ['shop-en.png', `${base}/shop`],
  ['shop-ar.png', `${base}/ar/shop`]
]

for (const [name, url] of publicShots) {
  const out = resolve(outDir, name)
  await runChrome(url, out)
  console.log('saved', name)
}

const adminEnPub = resolve(publicDir, '_shot-admin-en.html')
const adminArPub = resolve(publicDir, '_shot-admin-ar.html')
writeFileSync(adminEnPub, await authedHtml('/admin'))
writeFileSync(adminArPub, await authedHtml('/ar/admin'))
await runChrome(`${base}/_shot-admin-en.html`, resolve(outDir, 'admin-en.png'))
await runChrome(`${base}/_shot-admin-ar.html`, resolve(outDir, 'admin-ar.png'))
console.log('saved admin-en.png admin-ar.png')

for (const file of [adminEnPub, adminArPub]) {
  try {
    unlinkSync(file)
  } catch {
    /* ignore */
  }
}
console.log('done')
