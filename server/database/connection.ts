import { createClient, type Client, type Config } from '@libsql/client'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export const DEFAULT_DATABASE_URL = 'file:./data/nexa.db'

/**
 * @description True when DATABASE_URL points at hosted libsql/Turso (not a local file)
 * @param {string} [url]
 * @returns {boolean}
 */
export function isRemoteDatabaseUrl(url = getDatabaseUrl()): boolean {
  return url.startsWith('libsql://') || url.startsWith('https://')
}

/**
 * @description Resolve DATABASE_URL with local file default
 * @returns {string}
 */
export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL || DEFAULT_DATABASE_URL
}

/**
 * @description Turso / libsql auth token from env (never commit secrets)
 * @returns {string | undefined}
 */
export function getDatabaseAuthToken(): string | undefined {
  return process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN || undefined
}

/**
 * @description Absolute path for a local `file:` DATABASE_URL
 * @param {string} [databaseUrl]
 * @returns {string}
 */
export function resolveLocalDbPath(databaseUrl = getDatabaseUrl()): string {
  if (isRemoteDatabaseUrl(databaseUrl)) {
    throw new Error(`Cannot resolve a local file path for remote DATABASE_URL: ${databaseUrl}`)
  }
  const path = databaseUrl.startsWith('file:') ? databaseUrl.slice('file:'.length) : databaseUrl
  return resolve(process.cwd(), path)
}

/**
 * @description Build @libsql/client config for file or remote Turso URL
 * @param {string} [databaseUrl]
 * @returns {Config}
 */
export function getLibsqlClientConfig(databaseUrl = getDatabaseUrl()): Config {
  if (isRemoteDatabaseUrl(databaseUrl)) {
    const authToken = getDatabaseAuthToken()
    if (!authToken) {
      throw new Error(
        'TURSO_AUTH_TOKEN is required when DATABASE_URL is a remote libsql/Turso URL (libsql:// or https://)'
      )
    }
    return { url: databaseUrl, authToken }
  }

  // Vercel serverless has no durable local disk — require Turso there
  if (process.env.VERCEL === '1' || process.env.VERCEL_ENV) {
    throw new Error(
      'On Vercel, set DATABASE_URL to a Turso libsql:// URL and TURSO_AUTH_TOKEN. Local file SQLite is not durable on serverless.'
    )
  }

  const dbPath = resolveLocalDbPath(databaseUrl)
  mkdirSync(dirname(dbPath), { recursive: true })
  return { url: `file:${dbPath}` }
}

/**
 * @description Create a libsql client for the configured DATABASE_URL
 * @param {string} [databaseUrl]
 * @returns {Client}
 */
export function createAppLibsqlClient(databaseUrl = getDatabaseUrl()): Client {
  return createClient(getLibsqlClientConfig(databaseUrl))
}
