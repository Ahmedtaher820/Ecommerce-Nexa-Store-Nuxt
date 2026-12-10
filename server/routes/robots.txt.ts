/**
 * @description Dynamic robots.txt for the storefront
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const site = String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /account',
    'Disallow: /checkout',
    'Disallow: /api/',
    `Sitemap: ${site}/sitemap.xml`,
    ''
  ].join('\n')
})
