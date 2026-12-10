import { describe, expect, it } from 'vitest'
import { assertAdminRole, assertAdminUser, assertAuthenticated, isAdminRole } from '../../server/utils/auth'

describe('authz helpers', () => {
  it('assertAuthenticated rejects missing user', () => {
    expect(() => assertAuthenticated(null)).toThrow()
  })

  it('assertAdminRole allows admin and super_admin', () => {
    expect(() => assertAdminRole('admin')).not.toThrow()
    expect(() => assertAdminRole('super_admin')).not.toThrow()
    expect(() => assertAdminRole('customer')).toThrow()
  })

  it('assertAdminUser validates both auth and role', () => {
    const admin = {
      id: '1',
      email: 'a@nexa.local',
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

  it('isAdminRole recognizes admin area roles', () => {
    expect(isAdminRole('admin')).toBe(true)
    expect(isAdminRole('super_admin')).toBe(true)
    expect(isAdminRole('customer')).toBe(false)
  })
})
