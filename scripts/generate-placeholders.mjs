import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const productDir = join(root, 'public/images/products')
const categoryDir = join(root, 'public/images/categories')
mkdirSync(productDir, { recursive: true })
mkdirSync(categoryDir, { recursive: true })

const colors = ['#F7F3EE', '#EFE8DF', '#D6CBBE', '#C4A574', '#1A1A1A', '#E4D9CB', '#A8895A', '#2A2A2A']

for (let i = 1; i <= 40; i++) {
  const bg = colors[(i - 1) % colors.length]
  const fg = bg === '#1A1A1A' || bg === '#2A2A2A' ? '#F7F3EE' : '#1A1A1A'
  const label = String(i).padStart(2, '0')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="${bg}"/><text x="50%" y="48%" text-anchor="middle" fill="${fg}" font-family="Georgia, serif" font-size="42">Nexa</text><text x="50%" y="55%" text-anchor="middle" fill="${fg}" font-family="sans-serif" font-size="22" opacity="0.7">Product ${label}</text></svg>`
  writeFileSync(join(productDir, `product-${label}.svg`), svg)
}

for (let i = 1; i <= 8; i++) {
  const bg = colors[i % colors.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200"><rect width="900" height="1200" fill="${bg}"/><text x="50%" y="50%" text-anchor="middle" fill="#1A1A1A" font-family="Georgia, serif" font-size="48">Category ${i}</text></svg>`
  writeFileSync(join(categoryDir, `category-${i}.svg`), svg)
}

console.log('placeholders written')
