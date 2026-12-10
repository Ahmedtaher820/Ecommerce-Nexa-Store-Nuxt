import { describe, expect, it } from 'vitest'
import {
  assertAdminRole,
  assertAdminUser,
  assertAuthenticated,
  assertPermission,
  isAdminRole
} from '../../server/utils/auth'
import { PERMISSIONS, ROLE_PERMISSION_MAP } from '../../server/constants/permissions'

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

  it('assertPermission enforces permission keys', () => {
    expect(() =>
      assertPermission(ROLE_PERMISSION_MAP.admin, PERMISSIONS.PRODUCTS_MANAGE)
    ).not.toThrow()
    expect(() =>
      assertPermission(ROLE_PERMISSION_MAP.admin, PERMISSIONS.ROLES_MANAGE)
    ).toThrow(/Missing permission/)
    expect(() =>
      assertPermission(ROLE_PERMISSION_MAP.customer, PERMISSIONS.ANALYTICS_VIEW)
    ).toThrow(/Missing permission/)
  })

  it('maps expected permissions for admin vs customer', () => {
    expect(ROLE_PERMISSION_MAP.admin).toContain(PERMISSIONS.INVENTORY_MANAGE)
    expect(ROLE_PERMISSION_MAP.admin).toContain(PERMISSIONS.ORDERS_MANAGE)
    expect(ROLE_PERMISSION_MAP.admin).toContain(PERMISSIONS.REVIEWS_MODERATE)
    expect(ROLE_PERMISSION_MAP.customer).toEqual([])
    expect(ROLE_PERMISSION_MAP.super_admin).toContain(PERMISSIONS.ROLES_MANAGE)
  })
})
