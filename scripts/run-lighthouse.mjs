/**
 * @description Run Chrome Lighthouse against production preview; write JSON + summary
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const base = process.env.SMOKE_BASE || process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3001'
const outDir = resolve(process.cwd(), 'docs/qa-evidence/lighthouse')
mkdirSync(outDir, { recursive: true })

const chrome = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
].find((p) => existsSync(p))

if (!chrome) {
  console.error('No Chrome/Edge for Lighthouse')
  process.exit(1)
}

const pages = [
  ['home', `${base}/`],
  ['shop', `${base}/shop`],
  ['login', `${base}/login`]
]

function runOne(name, url) {
  const outJson = resolve(outDir, `${name}.json`)
  const args = [
    url,
    '--quiet',
    '--chrome-path=' + chrome,
    '--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',
    '--only-categories=performance,accessibility,best-practices,seo',
    '--output=json',
    `--output-path=${outJson}`,
    '--preset=desktop'
  ]
  return new Promise((resolvePromise, reject) => {
    const child = spawn('npx', ['--yes', 'lighthouse@12.2.1', ...args], {
      cwd: process.cwd(),
      env: { ...process.env, npm_config_cache: process.env.npm_config_cache || 'A:\\npm-cache' },
      shell: true,
      stdio: 'inherit'
    })
    child.on('exit', (code) => {
      if (code === 0 && existsSync(outJson)) resolvePromise(outJson)
      else reject(new Error(`lighthouse ${name} exit ${code}`))
    })
  })
}

const summary = []
for (const [name, url] of pages) {
  console.log('Lighthouse', name, url)
  try {
    const file = await runOne(name, url)
    const raw = JSON.parse(readFileSync(file, 'utf8'))
    const cats = raw.categories || {}
    const audits = raw.audits || {}
    summary.push({
      page: name,
      url,
      formFactor: 'desktop',
      scores: {
        performance: Math.round((cats.performance?.score || 0) * 100),
        accessibility: Math.round((cats.accessibility?.score || 0) * 100),
        bestPractices: Math.round((cats['best-practices']?.score || 0) * 100),
        seo: Math.round((cats.seo?.score || 0) * 100)
      },
      metrics: {
        LCP_ms: audits['largest-contentful-paint']?.numericValue,
        CLS: audits['cumulative-layout-shift']?.numericValue,
        TTFB_ms: audits['server-response-time']?.numericValue,
        TBT_ms: audits['total-blocking-time']?.numericValue,
        FCP_ms: audits['first-contentful-paint']?.numericValue
      }
    })
  } catch (error) {
    summary.push({ page: name, url, error: String(error.message || error) })
  }
}

writeFileSync(resolve(outDir, 'summary.json'), JSON.stringify(summary, null, 2))
writeFileSync(
  resolve(outDir, 'SUMMARY.md'),
  [
    '# Lighthouse summary (production build)',
    '',
    `Base: ${base}`,
    `Chrome: ${chrome}`,
    `Form factor: desktop`,
    '',
    '```json',
    JSON.stringify(summary, null, 2),
    '```',
    ''
  ].join('\n')
)
console.log(JSON.stringify(summary, null, 2))
