/**
 * @description XML sitemap for home, shop, search, and product detail URLs
 */
import { products, categories } from '../database/schema'
import { useDb } from '../database/client'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const site = String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
  const db = useDb()

  const productRows = await db
    .select({ slug: products.slug, updatedAt: products.updatedAt })
    .from(products)
    .where(eq(products.isActive, true))
  const categoryRows = await db
    .select({ slug: categories.slug })
    .from(categories)
    .where(eq(categories.isActive, true))

  const staticPaths = [
    '/',
    '/shop',
    '/search',
    '/collections',
    '/about',
    '/contact',
    '/faq',
    '/shipping-returns',
    '/privacy',
    '/terms',
    '/ar',
    '/ar/shop',
    '/ar/search',
    '/ar/collections',
    '/ar/about',
    '/ar/contact',
    '/ar/faq',
    '/ar/shipping-returns',
    '/ar/privacy',
    '/ar/terms'
  ]
  const urls: string[] = []

  for (const path of staticPaths) {
    urls.push(
      `<url><loc>${site}${path === '/' ? '' : path}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`
    )
  }

  for (const cat of categoryRows) {
    urls.push(
      `<url><loc>${site}/collections/${encodeURIComponent(cat.slug)}</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>`
    )
    urls.push(
      `<url><loc>${site}/ar/collections/${encodeURIComponent(cat.slug)}</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>`
    )
    urls.push(
      `<url><loc>${site}/shop?category=${encodeURIComponent(cat.slug)}</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>`
    )
    urls.push(
      `<url><loc>${site}/ar/shop?category=${encodeURIComponent(cat.slug)}</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>`
    )
  }

  for (const product of productRows) {
    const lastmod = product.updatedAt
      ? `<lastmod>${new Date(product.updatedAt).toISOString()}</lastmod>`
      : ''
    urls.push(
      `<url><loc>${site}/shop/${product.slug}</loc>${lastmod}<changefreq>weekly</changefreq><priority>0.7</priority></url>`
    )
    urls.push(
      `<url><loc>${site}/ar/shop/${product.slug}</loc>${lastmod}<changefreq>weekly</changefreq><priority>0.7</priority></url>`
    )
  }

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
})
