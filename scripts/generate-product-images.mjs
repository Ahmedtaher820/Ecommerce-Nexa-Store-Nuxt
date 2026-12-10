/**
 * @description Generate rich local offline SVG product/category/hero imagery under public/images
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public', 'images')

const categories = [
  { key: 'women', accent: '#C4A574', shape: 'dress' },
  { key: 'men', accent: '#5C6B73', shape: 'blazer' },
  { key: 'accessories', accent: '#8B7355', shape: 'watch' },
  { key: 'beauty', accent: '#B89B8A', shape: 'bottle' },
  { key: 'home', accent: '#9A8F7A', shape: 'vase' },
  { key: 'shoes', accent: '#6E5A4A', shape: 'shoe' },
  { key: 'bags', accent: '#A67C52', shape: 'bag' },
  { key: 'jewelry', accent: '#D4AF37', shape: 'gem' }
]

function shapeMarkup(shape, accent, variant = 0) {
  const shift = variant * 12
  switch (shape) {
    case 'dress':
      return `<path d="M300 ${220 + shift}h200l40 120h-60l20 320H300l20-320h-60z" fill="${accent}" opacity="0.85"/><circle cx="400" cy="${190 + shift}" r="36" fill="#1A1A1A" opacity="0.15"/>`
    case 'blazer':
      return `<path d="M280 ${200 + shift}h240l40 40v360H240V240z" fill="${accent}" opacity="0.8"/><path d="M400 ${200 + shift}v400M320 ${260 + shift}l80 80 80-80" stroke="#1A1A1A" stroke-width="8" fill="none" opacity="0.25"/>`
    case 'watch':
      return `<rect x="355" y="${160 + shift}" width="90" height="140" rx="18" fill="${accent}"/><circle cx="400" cy="${380 + shift}" r="90" fill="#F7F3EE" stroke="${accent}" stroke-width="18"/><circle cx="400" cy="${380 + shift}" r="8" fill="#1A1A1A"/><path d="M400 ${380 + shift}v-40M400 ${380 + shift}h28" stroke="#1A1A1A" stroke-width="6"/>`
    case 'bottle':
      return `<rect x="360" y="${180 + shift}" width="80" height="40" rx="8" fill="#1A1A1A" opacity="0.35"/><rect x="340" y="${220 + shift}" width="120" height="320" rx="40" fill="${accent}"/><ellipse cx="400" cy="${300 + shift}" rx="36" ry="50" fill="#fff" opacity="0.25"/>`
    case 'vase':
      return `<path d="M340 ${240 + shift}c0-40 20-60 60-60s60 20 60 60c40 40 40 200-20 280H360c-60-80-60-240-20-280z" fill="${accent}"/><circle cx="400" cy="${320 + shift}" r="28" fill="#fff" opacity="0.2"/>`
    case 'shoe':
      return `<path d="M220 ${420 + shift}c40-80 120-120 220-110 80 8 140 40 160 70v40H220z" fill="${accent}"/><path d="M240 ${430 + shift}h300" stroke="#1A1A1A" stroke-width="10" opacity="0.2"/>`
    case 'bag':
      return `<path d="M260 ${280 + shift}h280l20 260H240z" fill="${accent}"/><path d="M320 ${280 + shift}v-40a80 80 0 0 1 160 0v40" stroke="#1A1A1A" stroke-width="14" fill="none" opacity="0.35"/>`
    case 'gem':
    default:
      return `<path d="M400 ${180 + shift}l120 100-120 220L280 ${280 + shift}z" fill="${accent}"/><path d="M280 ${280 + shift}h240" stroke="#fff" stroke-width="6" opacity="0.35"/>`
  }
}

function productSvg({ index, category, variant, label }) {
  const bgA = variant === 0 ? '#F7F3EE' : variant === 1 ? '#EFE8DF' : variant === 2 ? '#E7DDD0' : '#F3EEE7'
  const bgB = variant % 2 === 0 ? '#E8DFD2' : '#DDD2C3'
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="g${index}${variant}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgA}"/>
      <stop offset="100%" stop-color="${bgB}"/>
    </linearGradient>
    <radialGradient id="r${index}${variant}" cx="30%" cy="20%" r="70%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="1000" fill="url(#g${index}${variant})"/>
  <rect width="800" height="1000" fill="url(#r${index}${variant})"/>
  <circle cx="640" cy="180" r="120" fill="${category.accent}" opacity="0.12"/>
  <circle cx="140" cy="820" r="160" fill="${category.accent}" opacity="0.1"/>
  ${shapeMarkup(category.shape, category.accent, variant)}
  <text x="48" y="64" fill="#1A1A1A" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="600">Nexa</text>
  <text x="48" y="960" fill="#1A1A1A" font-family="DM Sans, Arial, sans-serif" font-size="20" opacity="0.45">${label}</text>
</svg>`
}

function categorySvg(category, i) {
  return productSvg({
    index: 100 + i,
    category,
    variant: 0,
    label: category.key
  })
}

function bannerSvg(title, accent) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" role="img" aria-label="${title}">
  <defs>
    <linearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7F3EE"/>
      <stop offset="55%" stop-color="#E8DFD2"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#hero)"/>
  <circle cx="1180" cy="280" r="220" fill="#1A1A1A" opacity="0.08"/>
  <path d="M980 220h260l40 80v360H940V300z" fill="#1A1A1A" opacity="0.18"/>
  <text x="96" y="200" fill="#1A1A1A" font-family="Georgia, serif" font-size="72" font-weight="600">Nexa</text>
  <text x="96" y="300" fill="#1A1A1A" font-family="Georgia, serif" font-size="56">${title}</text>
</svg>`
}

mkdirSync(join(out, 'products'), { recursive: true })
mkdirSync(join(out, 'categories'), { recursive: true })
mkdirSync(join(out, 'hero'), { recursive: true })
mkdirSync(join(out, 'banners'), { recursive: true })

let written = 0
for (let i = 1; i <= 64; i++) {
  const category = categories[(i - 1) % categories.length]
  const id = String(i).padStart(2, '0')
  const variants = ['', '-a', '-b', '-c']
  variants.forEach((suffix, variant) => {
    const name = suffix ? `product-${id}${suffix}.svg` : `product-${id}.svg`
    writeFileSync(
      join(out, 'products', name),
      productSvg({
        index: i,
        category,
        variant,
        label: `${category.key} ${id}${suffix}`
      }),
      'utf8'
    )
    written += 1
  })
}

categories.forEach((category, i) => {
  writeFileSync(join(out, 'categories', `category-${i + 1}.svg`), categorySvg(category, i), 'utf8')
  written += 1
})

writeFileSync(join(out, 'hero', 'hero-home.svg'), bannerSvg('Elevate Your Style', '#C4A574'), 'utf8')
writeFileSync(join(out, 'hero', 'hero-mobile.svg'), bannerSvg('Elevate Your Style', '#A67C52'), 'utf8')
writeFileSync(join(out, 'banners', 'promo-offer.svg'), bannerSvg('Get 30% Off', '#8B7355'), 'utf8')
written += 3

console.log(`Generated ${written} SVG assets under public/images`)
