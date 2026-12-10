import type { H3Event } from 'h3'
import type { UserRoleValue } from '../../app/enums/user'
import { forbidden, unauthorized } from './errors'

export type SessionUser = {
  id: string
  email: string
  fullName: string
  role: UserRoleValue
}

/**
 * @description Pure check — user must be present
 */
export function assertAuthenticated(
  user: SessionUser | null | undefined
): asserts user is SessionUser {
  if (!user?.id) throw unauthorized()
}

/**
 * @description Pure check — role must be admin
 */
export function assertAdminRole(role: string): void {
  if (role !== 'admin') throw forbidden('Admin access required')
}

/**
 * @description Pure check — authenticated admin user
 */
export function assertAdminUser(user: SessionUser | null | undefined): SessionUser {
  assertAuthenticated(user)
  assertAdminRole(user.role)
  return user
}

/**
 * @description Resolve session user from event via nuxt-auth-utils (auto-imported in Nitro)
 */
export async function getOptionalSessionUser(event: H3Event): Promise<SessionUser | null> {
  const session = await getUserSession(event)
  const user = session?.user as SessionUser | undefined
  return user?.id ? user : null
}

/**
 * @description Require authenticated session user
 */
export async function requireAuthUser(event: H3Event): Promise<SessionUser> {
  const user = await getOptionalSessionUser(event)
  assertAuthenticated(user)
  return user
}

/**
 * @description Require admin session user
 */
export async function requireAdminUser(event: H3Event): Promise<SessionUser> {
  const user = await requireAuthUser(event)
  assertAdminRole(user.role)
  return user
}
