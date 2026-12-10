import { relations } from 'drizzle-orm'
import {
  addresses,
  cartItems,
  carts,
  categories,
  inventory,
  inventoryMovements,
  orderItems,
  orders,
  payments,
  permissions,
  productImages,
  productSpecifications,
  productVariants,
  products,
  reviewComments,
  reviewReports,
  reviews,
  rolePermissions,
  roles,
  shippingMethods,
  users,
  wishlists
} from './schema'

export const rolesRelations = relations(roles, ({ many }) => ({
  permissions: many(rolePermissions),
  users: many(users)
}))

export const permissionsRelations = relations(permissions, ({ many }) => ({
  roles: many(rolePermissions)
}))

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, {
    fields: [rolePermissions.roleId],
    references: [roles.id]
  }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id]
  })
}))

export const usersRelations = relations(users, ({ one, many }) => ({
  roleRef: one(roles, {
    fields: [users.roleId],
    references: [roles.id]
  }),
  addresses: many(addresses),
  reviews: many(reviews),
  wishlists: many(wishlists),
  orders: many(orders)
}))

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: 'category_parent'
  }),
  children: many(categories, { relationName: 'category_parent' }),
  products: many(products)
}))

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id]
  }),
  images: many(productImages),
  variants: many(productVariants),
  specifications: many(productSpecifications),
  reviews: many(reviews),
  wishlists: many(wishlists)
}))

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id]
  })
}))

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id]
  }),
  inventoryRow: one(inventory, {
    fields: [productVariants.id],
    references: [inventory.variantId]
  })
}))

export const productSpecificationsRelations = relations(productSpecifications, ({ one }) => ({
  product: one(products, {
    fields: [productSpecifications.productId],
    references: [products.id]
  })
}))

export const inventoryRelations = relations(inventory, ({ one, many }) => ({
  variant: one(productVariants, {
    fields: [inventory.variantId],
    references: [productVariants.id]
  }),
  movements: many(inventoryMovements)
}))

export const inventoryMovementsRelations = relations(inventoryMovements, ({ one }) => ({
  inventory: one(inventory, {
    fields: [inventoryMovements.inventoryId],
    references: [inventory.id]
  }),
  variant: one(productVariants, {
    fields: [inventoryMovements.variantId],
    references: [productVariants.id]
  }),
  createdByUser: one(users, {
    fields: [inventoryMovements.createdBy],
    references: [users.id]
  })
}))

export const reviewsRelations = relations(reviews, ({ one, many }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id]
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id]
  }),
  comments: many(reviewComments),
  reports: many(reviewReports)
}))

export const reviewCommentsRelations = relations(reviewComments, ({ one }) => ({
  review: one(reviews, {
    fields: [reviewComments.reviewId],
    references: [reviews.id]
  }),
  user: one(users, {
    fields: [reviewComments.userId],
    references: [users.id]
  })
}))

export const reviewReportsRelations = relations(reviewReports, ({ one }) => ({
  review: one(reviews, {
    fields: [reviewReports.reviewId],
    references: [reviews.id]
  }),
  reporter: one(users, {
    fields: [reviewReports.reporterId],
    references: [users.id]
  })
}))

export const wishlistsRelations = relations(wishlists, ({ one }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id]
  }),
  product: one(products, {
    fields: [wishlists.productId],
    references: [products.id]
  })
}))

export const addressesRelations = relations(addresses, ({ one }) => ({
  user: one(users, {
    fields: [addresses.userId],
    references: [users.id]
  })
}))

export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, {
    fields: [carts.userId],
    references: [users.id]
  }),
  items: many(cartItems)
}))

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id]
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id]
  }),
  variant: one(productVariants, {
    fields: [cartItems.variantId],
    references: [productVariants.id]
  })
}))

export const shippingMethodsRelations = relations(shippingMethods, ({ many }) => ({
  orders: many(orders)
}))

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id]
  }),
  shippingMethodRef: one(shippingMethods, {
    fields: [orders.shippingMethodId],
    references: [shippingMethods.id]
  }),
  items: many(orderItems),
  payments: many(payments)
}))

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id]
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id]
  })
}))

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id]
  })
}))
