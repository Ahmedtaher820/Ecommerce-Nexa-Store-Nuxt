import { describe, expect, it } from 'vitest'
import {
  ALL_PERMISSION_KEYS,
  PERMISSIONS,
  ROLE_PERMISSION_MAP
} from '../../server/constants/permissions'

describe('RBAC permission map', () => {
  it('defines a non-empty permission catalog', () => {
    expect(ALL_PERMISSION_KEYS.length).toBeGreaterThan(5)
    expect(PERMISSIONS.ROLES_MANAGE).toBe('roles.manage')
  })

  it('gives super_admin every permission', () => {
    expect(ROLE_PERMISSION_MAP.super_admin).toEqual(ALL_PERMISSION_KEYS)
  })

  it('gives admin catalog/order permissions but not roles.manage', () => {
    expect(ROLE_PERMISSION_MAP.admin).toContain(PERMISSIONS.PRODUCTS_MANAGE)
    expect(ROLE_PERMISSION_MAP.admin).not.toContain(PERMISSIONS.ROLES_MANAGE)
  })

  it('gives customer no admin permissions', () => {
    expect(ROLE_PERMISSION_MAP.customer).toEqual([])
  })
})
