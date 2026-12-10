/**
 * @description Canonical permission keys used by RBAC checks
 */
export const PERMISSIONS = {
  PRODUCTS_MANAGE: 'products.manage',
  CATEGORIES_MANAGE: 'categories.manage',
  INVENTORY_MANAGE: 'inventory.manage',
  ORDERS_MANAGE: 'orders.manage',
  CUSTOMERS_MANAGE: 'customers.manage',
  REVIEWS_MODERATE: 'reviews.moderate',
  COUPONS_MANAGE: 'coupons.manage',
  ANALYTICS_VIEW: 'analytics.view',
  ROLES_MANAGE: 'roles.manage'
} as const

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export const ALL_PERMISSION_KEYS = Object.values(PERMISSIONS)

/**
 * @description Default permission grants per role slug
 */
export const ROLE_PERMISSION_MAP: Record<'super_admin' | 'admin' | 'customer', PermissionKey[]> = {
  super_admin: [...ALL_PERMISSION_KEYS],
  admin: [
    PERMISSIONS.PRODUCTS_MANAGE,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.INVENTORY_MANAGE,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.CUSTOMERS_MANAGE,
    PERMISSIONS.REVIEWS_MODERATE,
    PERMISSIONS.COUPONS_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW
  ],
  customer: []
}
