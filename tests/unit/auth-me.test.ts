import { describe, expect, it, vi } from 'vitest'

vi.mock('../../server/utils/auth', () => ({
  getOptionalSessionUser: vi.fn(async () => null)
}))

vi.mock('../../server/services/authService', () => ({
  authService: {
    getProfile: vi.fn()
  }
}))

describe('meHandler guest response', () => {
  it('returns 200-shaped payload with user null for guests', async () => {
    const { meHandler } = await import('../../server/handlers/auth/authHandlers')
    const result = await meHandler({} as never)
    expect(result).toEqual({ data: { user: null } })
  })
})
