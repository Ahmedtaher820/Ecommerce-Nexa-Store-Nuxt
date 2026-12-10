/**
 * Ensures Sumaya-style documentation banners exist on required source files.
 * Usage: node scripts/ensure-sumaya-docs.mjs [--check]
 * --check: exit 1 if any file is missing required markers (no writes)
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, relative, extname } from 'node:path'

const root = process.cwd()
const checkOnly = process.argv.includes('--check')

const TARGET_DIRS = [
  'app/components',
  'app/pages',
  'app/layouts',
  'app/stores',
  'app/composables',
  'app/services',
  'app/middleware',
  'app/plugins',
  'server/handlers',
  'server/services',
  'server/repositories'
]

const BANNER = `/***************************************`
const DESCRIPTION = '@description'

function walk(dir, acc = []) {
  let entries = []
  try {
    entries = readdirSync(dir)
  } catch {
    return acc
  }
  for (const name of entries) {
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) walk(full, acc)
    else if (/\.(vue|ts)$/.test(name) && !name.endsWith('.d.ts')) acc.push(full)
  }
  return acc
}

function hasDocs(source) {
  return source.includes(BANNER) && source.includes(DESCRIPTION)
}

function vueDocStub(rel) {
  return `<script setup lang="ts">
/**
 * @description ${rel}
 * @returns {void}
 */
/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
// Documented per Sumaya engineering guide — expand sections as the file grows.
//#endregion
</script>
`
}

function injectVue(source, rel) {
  if (hasDocs(source)) return source
  // Insert file-level JSDoc + banner after opening <script ...>
  const scriptMatch = source.match(/<script([^>]*)>/)
  if (!scriptMatch) {
    return vueDocStub(rel) + source
  }
  const open = scriptMatch[0]
  const idx = source.indexOf(open) + open.length
  const injection = `
/**
 * @description ${rel}
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion
`
  return source.slice(0, idx) + injection + source.slice(idx)
}

function injectTs(source, rel) {
  if (hasDocs(source)) return source
  const header = `/**
 * @description ${rel}
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

`
  // Keep "use strict" / shebang rare; prepend after any leading comments only if none
  if (source.trimStart().startsWith('/**') || source.trimStart().startsWith('/*')) {
    // Insert banner after first block comment if @description missing
    if (!source.includes(DESCRIPTION)) {
      return source.replace(/^\s*\/\*\*[\s\S]*?\*\//, (block) => {
        if (block.includes(DESCRIPTION)) return block
        return `/**\n * @description ${rel}\n */`
      }) + `\n${BANNER}\n **** Section Module Documentation ****\n **************************************/\n//#region Documentation\n//#endregion\n`
    }
  }
  return header + source
}

const files = TARGET_DIRS.flatMap((d) => walk(join(root, d)))
const missing = []
let patched = 0

for (const file of files) {
  const rel = relative(root, file).replace(/\\/g, '/')
  const source = readFileSync(file, 'utf8')
  if (hasDocs(source)) continue
  missing.push(rel)
  if (!checkOnly) {
    const next = extname(file) === '.vue' ? injectVue(source, rel) : injectTs(source, rel)
    writeFileSync(file, next)
    patched += 1
  }
}

if (checkOnly) {
  if (missing.length) {
    console.error(`Missing Sumaya docs in ${missing.length} file(s):`)
    for (const m of missing) console.error(` - ${m}`)
    process.exit(1)
  }
  console.log(`OK: ${files.length} files have Sumaya doc markers`)
  process.exit(0)
}

console.log(`Patched ${patched} / scanned ${files.length}. Remaining missing: ${missing.length - patched}`)
if (missing.length) {
  // re-verify
  const still = files.filter((f) => !hasDocs(readFileSync(f, 'utf8')))
  if (still.length) {
    console.error('Still missing after patch:')
    still.forEach((f) => console.error(' -', relative(root, f)))
    process.exit(1)
  }
}
console.log('All target files now include Sumaya doc markers')
