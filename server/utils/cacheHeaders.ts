/**
 * @description Short CDN/browser cache hints for public read APIs
 */
import type { H3Event } from 'h3'

/**
 * @description Apply SWR-friendly Cache-Control for catalog reads
 * @param {H3Event} event
 * @param {number} [maxAgeSeconds]
 * @returns {void}
 */
export function setPublicReadCache(event: H3Event, maxAgeSeconds = 60): void {
  const swr = Math.max(maxAgeSeconds * 5, 300)
  setHeader(
    event,
    'Cache-Control',
    `public, max-age=0, s-maxage=${maxAgeSeconds}, stale-while-revalidate=${swr}`
  )
}
