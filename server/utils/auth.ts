import type { H3Event } from 'h3'
import { ADMIN_ROLES, type UserRoleValue } from '../../app/enums/user'
import type { PermissionKey } from '../constants/permissions'
import { useDb } from '../database/client'
import { permissions, rolePermissions, roles } from '../database/schema'
import { eq } from 'drizzle-orm'
import { forbidden, unauthorized } from './errors'

export type SessionUser = {
  id: string
  email: string
  fullName: string
  role: UserRoleValue
}

/**
 * @description Pure check — user must be present
 * @param {SessionUser | null | undefined} user
 * @returns {void}
 */
export function assertAuthenticated(
  user: SessionUser | null | undefined
): asserts user is SessionUser {
  if (!user?.id) throw unauthorized()
}

/**
 * @description Pure check — role must be admin or super_admin
 * @param {string} role
 * @returns {void}
 */
export function assertAdminRole(role: string): void {
  if (!ADMIN_ROLES.includes(role as UserRoleValue)) {
    throw forbidden('Admin access required')
  }
}

/**
 * @description Pure check — authenticated admin user
 * @param {SessionUser | null | undefined} user
 * @returns {SessionUser}
 */
export function assertAdminUser(user: SessionUser | null | undefined): SessionUser {
  assertAuthenticated(user)
  assertAdminRole(user.role)
  return user
}

/**
 * @description Resolve session user from event via nuxt-auth-utils
 * @param {H3Event} event
 * @returns {Promise<SessionUser | null>}
 */
export async function getOptionalSessionUser(event: H3Event): Promise<SessionUser | null> {
  const session = await getUserSession(event)
  const user = session?.user as SessionUser | undefined
  return user?.id ? user : null
}

/**
 * @description Require authenticated session user
 * @param {H3Event} event
 * @returns {Promise<SessionUser>}
 */
export async function requireAuthUser(event: H3Event): Promise<SessionUser> {
  const user = await getOptionalSessionUser(event)
  assertAuthenticated(user)
  return user
}

/**
 * @description Require admin session user
 * @param {H3Event} event
 * @returns {Promise<SessionUser>}
 */
export async function requireAdminUser(event: H3Event): Promise<SessionUser> {
  const user = await requireAuthUser(event)
  assertAdminRole(user.role)
  return user
}

/**
 * @description Load permission keys for a role slug
 * @param {UserRoleValue} roleSlug
 * @returns {Promise<PermissionKey[]>}
 */
export async function getPermissionsForRole(roleSlug: UserRoleValue): Promise<PermissionKey[]> {
  const db = useDb()
  const role = await db.query.roles.findFirst({
    where: eq(roles.slug, roleSlug)
  })
  if (!role) return []

  const rows = await db
    .select({ key: permissions.key })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(rolePermissions.roleId, role.id))

  return rows.map((row) => row.key as PermissionKey)
}

/**
 * @description Pure permission membership check
 * @param {PermissionKey[]} keys
 * @param {PermissionKey} permission
 * @returns {void}
 */
export function assertPermission(keys: PermissionKey[], permission: PermissionKey): void {
  if (!keys.includes(permission)) {
    throw forbidden(`Missing permission: ${permission}`)
  }
}

/**
 * @description Require a specific permission for the current session user
 * @param {H3Event} event
 * @param {PermissionKey} permission
 * @returns {Promise<SessionUser>}
 */
export async function requirePermission(
  event: H3Event,
  permission: PermissionKey
): Promise<SessionUser> {
  const user = await requireAuthUser(event)
  if (user.role === 'super_admin') return user
  assertAdminRole(user.role)
  const keys = await getPermissionsForRole(user.role)
  assertPermission(keys, permission)
  return user
}

/**
 * @description Check whether a role slug is an admin-area role
 * @param {string} role
 * @returns {boolean}
 */
export function isAdminRole(role: string): boolean {
  return ADMIN_ROLES.includes(role as UserRoleValue)
}
