export enum UserRole {
  Customer = 'customer',
  Admin = 'admin',
  SuperAdmin = 'super_admin'
}

export type UserRoleValue = `${UserRole}`

/**
 * @description Roles that can access the admin area
 */
export const ADMIN_ROLES: UserRoleValue[] = [UserRole.Admin, UserRole.SuperAdmin]
