import { afterEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_DATABASE_URL,
  getDatabaseUrl,
  getLibsqlClientConfig,
  isRemoteDatabaseUrl,
  resolveLocalDbPath
} from '../../server/database/connection'

const originalUrl = process.env.DATABASE_URL
const originalToken = process.env.TURSO_AUTH_TOKEN
const originalAlias = process.env.DATABASE_AUTH_TOKEN

afterEach(() => {
  if (originalUrl === undefined) delete process.env.DATABASE_URL
  else process.env.DATABASE_URL = originalUrl
  if (originalToken === undefined) delete process.env.TURSO_AUTH_TOKEN
  else process.env.TURSO_AUTH_TOKEN = originalToken
  if (originalAlias === undefined) delete process.env.DATABASE_AUTH_TOKEN
  else process.env.DATABASE_AUTH_TOKEN = originalAlias
})

describe('database connection helpers', () => {
  it('defaults to local file DATABASE_URL', () => {
    delete process.env.DATABASE_URL
    expect(getDatabaseUrl()).toBe(DEFAULT_DATABASE_URL)
    expect(isRemoteDatabaseUrl()).toBe(false)
    expect(resolveLocalDbPath()).toContain('nexa.db')
  })

  it('detects Turso/libsql remote URLs', () => {
    expect(isRemoteDatabaseUrl('libsql://demo-org.turso.io')).toBe(true)
    expect(isRemoteDatabaseUrl('https://demo-org.turso.io')).toBe(true)
    expect(isRemoteDatabaseUrl('file:./data/nexa.db')).toBe(false)
  })

  it('requires TURSO_AUTH_TOKEN for remote clients', () => {
    process.env.DATABASE_URL = 'libsql://demo-org.turso.io'
    delete process.env.TURSO_AUTH_TOKEN
    delete process.env.DATABASE_AUTH_TOKEN
    expect(() => getLibsqlClientConfig()).toThrow(/TURSO_AUTH_TOKEN/)
  })

  it('builds remote config with auth token', () => {
    process.env.DATABASE_URL = 'libsql://demo-org.turso.io'
    process.env.TURSO_AUTH_TOKEN = 'test-token'
    expect(getLibsqlClientConfig()).toEqual({
      url: 'libsql://demo-org.turso.io',
      authToken: 'test-token'
    })
  })

  it('builds local file config without auth token', () => {
    process.env.DATABASE_URL = 'file:./data/nexa.db'
    const config = getLibsqlClientConfig()
    expect(config.url?.startsWith('file:')).toBe(true)
    expect(config.authToken).toBeUndefined()
  })
})
