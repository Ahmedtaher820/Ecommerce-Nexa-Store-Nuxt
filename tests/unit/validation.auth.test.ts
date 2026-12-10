import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from '../../server/validation/auth'

describe('auth validation', () => {
  it('accepts a valid registration payload', () => {
    const parsed = registerSchema.parse({
      email: 'sara@nexa.local',
      password: 'Customer123!',
      fullName: 'Sara Nexa'
    })
    expect(parsed.email).toBe('sara@nexa.local')
  })

  it('rejects short passwords', () => {
    const result = registerSchema.safeParse({
      email: 'sara@nexa.local',
      password: 'short',
      fullName: 'Sara'
    })
    expect(result.success).toBe(false)
  })

  it('requires email for login', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'x' })
    expect(result.success).toBe(false)
  })
})
