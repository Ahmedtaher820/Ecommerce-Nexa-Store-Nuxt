import { describe, expect, it } from 'vitest'
import { assertAdminRole, assertAdminUser, assertAuthenticated } from '../../server/utils/auth'

describe('authorization helpers', () => {
  it('assertAuthenticated throws when missing', () => {
    expect(() => assertAuthenticated(null)).toThrow()
  })

  it('assertAdminRole allows admin only', () => {
    expect(() => assertAdminRole('admin')).not.toThrow()
    expect(() => assertAdminRole('customer')).toThrow()
  })

  it('assertAdminUser validates both auth and role', () => {
    const admin = {
      id: '1',
      email: 'admin@nexa.local',
      fullName: 'Admin',
      role: 'admin' as const
    }
    expect(assertAdminUser(admin).role).toBe('admin')
    expect(() =>
      assertAdminUser({
        id: '2',
        email: 'c@nexa.local',
        fullName: 'Customer',
        role: 'customer'
      })
    ).toThrow()
  })
})
