import { sql } from 'drizzle-orm'
import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core'

/**
 * @description Roles for RBAC (Super Admin / Admin / Customer)
 */
export const roles = sqliteTable(
  'roles',
  {
    id: text('id').primaryKey(),
    slug: text('slug', { enum: ['super_admin', 'admin', 'customer'] }).notNull(),
    nameEn: text('name_en').notNull(),
    nameAr: text('name_ar').notNull(),
    descriptionEn: text('description_en'),
    descriptionAr: text('description_ar'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [uniqueIndex('roles_slug_uidx').on(table.slug)]
)

/**
 * @description Fine-grained permission keys
 */
export const permissions = sqliteTable(
  'permissions',
  {
    id: text('id').primaryKey(),
    key: text('key').notNull(),
    descriptionEn: text('description_en').notNull(),
    descriptionAr: text('description_ar').notNull()
  },
  (table) => [uniqueIndex('permissions_key_uidx').on(table.key)]
)

/**
 * @description Role ↔ permission join
 */
export const rolePermissions = sqliteTable(
  'role_permissions',
  {
    id: text('id').primaryKey(),
    roleId: text('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionId: text('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'cascade' })
  },
  (table) => [
    uniqueIndex('role_permissions_uidx').on(table.roleId, table.permissionId),
    index('role_permissions_role_idx').on(table.roleId)
  ]
)

export const users = sqliteTable(
  'users',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    fullName: text('full_name').notNull(),
    /** @description Denormalized role slug for session compatibility */
    role: text('role', { enum: ['customer', 'admin', 'super_admin'] })
      .notNull()
      .default('customer'),
    roleId: text('role_id').references(() => roles.id),
    phone: text('phone'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [uniqueIndex('users_email_uidx').on(table.email)]
)

export const addresses = sqliteTable(
  'addresses',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    label: text('label').notNull().default('home'),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    line1: text('line1').notNull(),
    line2: text('line2'),
    city: text('city').notNull(),
    state: text('state'),
    postalCode: text('postal_code').notNull(),
    country: text('country').notNull().default('SA'),
    isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [index('addresses_user_idx').on(table.userId)]
)

export const categories = sqliteTable(
  'categories',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    parentId: text('parent_id'),
    nameEn: text('name_en').notNull(),
    nameAr: text('name_ar').notNull(),
    descriptionEn: text('description_en'),
    descriptionAr: text('description_ar'),
    imageUrl: text('image_url'),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    uniqueIndex('categories_slug_uidx').on(table.slug),
    index('categories_parent_idx').on(table.parentId)
  ]
)

export const products = sqliteTable(
  'products',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.id),
    brandEn: text('brand_en').notNull().default('Nexa'),
    brandAr: text('brand_ar').notNull().default('نيكسـا'),
    nameEn: text('name_en').notNull(),
    nameAr: text('name_ar').notNull(),
    descriptionEn: text('description_en').notNull(),
    descriptionAr: text('description_ar').notNull(),
    price: real('price').notNull(),
    compareAtPrice: real('compare_at_price'),
    isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false),
    isTrending: integer('is_trending', { mode: 'boolean' }).notNull().default(false),
    isNewArrival: integer('is_new_arrival', { mode: 'boolean' }).notNull().default(true),
    isBestSeller: integer('is_best_seller', { mode: 'boolean' }).notNull().default(false),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    averageRating: real('average_rating').notNull().default(0),
    reviewCount: integer('review_count').notNull().default(0),
    seoTitleEn: text('seo_title_en'),
    seoTitleAr: text('seo_title_ar'),
    seoDescriptionEn: text('seo_description_en'),
    seoDescriptionAr: text('seo_description_ar'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    uniqueIndex('products_slug_uidx').on(table.slug),
    index('products_category_idx').on(table.categoryId),
    index('products_price_idx').on(table.price)
  ]
)

export const productImages = sqliteTable(
  'product_images',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    altEn: text('alt_en'),
    altAr: text('alt_ar'),
    sortOrder: integer('sort_order').notNull().default(0),
    isPrimary: integer('is_primary', { mode: 'boolean' }).notNull().default(false)
  },
  (table) => [index('product_images_product_idx').on(table.productId)]
)

export const productVariants = sqliteTable(
  'product_variants',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    sku: text('sku').notNull(),
    colorEn: text('color_en'),
    colorAr: text('color_ar'),
    colorHex: text('color_hex'),
    size: text('size'),
    stock: integer('stock').notNull().default(0),
    priceOverride: real('price_override'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true)
  },
  (table) => [
    uniqueIndex('product_variants_sku_uidx').on(table.sku),
    index('product_variants_product_idx').on(table.productId)
  ]
)

export const productSpecifications = sqliteTable(
  'product_specifications',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    keyEn: text('key_en').notNull(),
    keyAr: text('key_ar').notNull(),
    valueEn: text('value_en').notNull(),
    valueAr: text('value_ar').notNull(),
    sortOrder: integer('sort_order').notNull().default(0)
  },
  (table) => [index('product_specs_product_idx').on(table.productId)]
)

export const inventory = sqliteTable(
  'inventory',
  {
    id: text('id').primaryKey(),
    variantId: text('variant_id')
      .notNull()
      .references(() => productVariants.id, { onDelete: 'cascade' }),
    quantity: integer('quantity').notNull().default(0),
    lowStockThreshold: integer('low_stock_threshold').notNull().default(5),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [uniqueIndex('inventory_variant_uidx').on(table.variantId)]
)

export const inventoryMovements = sqliteTable(
  'inventory_movements',
  {
    id: text('id').primaryKey(),
    inventoryId: text('inventory_id')
      .notNull()
      .references(() => inventory.id, { onDelete: 'cascade' }),
    variantId: text('variant_id')
      .notNull()
      .references(() => productVariants.id, { onDelete: 'cascade' }),
    delta: integer('delta').notNull(),
    reason: text('reason', {
      enum: ['seed', 'adjustment', 'sale', 'restock', 'return', 'cancel']
    }).notNull(),
    note: text('note'),
    createdBy: text('created_by').references(() => users.id),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    index('inventory_movements_inventory_idx').on(table.inventoryId),
    index('inventory_movements_variant_idx').on(table.variantId)
  ]
)

export const reviews = sqliteTable(
  'reviews',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    orderId: text('order_id'),
    rating: integer('rating').notNull(),
    title: text('title'),
    body: text('body').notNull(),
    isVerifiedPurchase: integer('is_verified_purchase', { mode: 'boolean' })
      .notNull()
      .default(false),
    status: text('status', { enum: ['pending', 'approved', 'rejected'] })
      .notNull()
      .default('pending'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    index('reviews_product_idx').on(table.productId),
    index('reviews_user_idx').on(table.userId),
    uniqueIndex('reviews_user_product_uidx').on(table.userId, table.productId)
  ]
)

export const reviewComments = sqliteTable(
  'review_comments',
  {
    id: text('id').primaryKey(),
    reviewId: text('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    status: text('status', { enum: ['pending', 'approved', 'rejected'] })
      .notNull()
      .default('approved'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [index('review_comments_review_idx').on(table.reviewId)]
)

export const reviewReports = sqliteTable(
  'review_reports',
  {
    id: text('id').primaryKey(),
    reviewId: text('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    reporterId: text('reporter_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    reason: text('reason').notNull(),
    status: text('status', { enum: ['open', 'resolved', 'dismissed'] })
      .notNull()
      .default('open'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    index('review_reports_review_idx').on(table.reviewId),
    uniqueIndex('review_reports_unique_uidx').on(table.reviewId, table.reporterId)
  ]
)

export const wishlists = sqliteTable(
  'wishlists',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    uniqueIndex('wishlists_user_product_uidx').on(table.userId, table.productId),
    index('wishlists_user_idx').on(table.userId)
  ]
)

export const carts = sqliteTable(
  'carts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
    guestToken: text('guest_token'),
    couponCode: text('coupon_code'),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    index('carts_user_idx').on(table.userId),
    uniqueIndex('carts_guest_uidx').on(table.guestToken)
  ]
)

export const cartItems = sqliteTable(
  'cart_items',
  {
    id: text('id').primaryKey(),
    cartId: text('cart_id')
      .notNull()
      .references(() => carts.id, { onDelete: 'cascade' }),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    variantId: text('variant_id').references(() => productVariants.id),
    quantity: integer('quantity').notNull().default(1),
    unitPrice: real('unit_price').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [index('cart_items_cart_idx').on(table.cartId)]
)

export const shippingMethods = sqliteTable(
  'shipping_methods',
  {
    id: text('id').primaryKey(),
    code: text('code').notNull(),
    nameEn: text('name_en').notNull(),
    nameAr: text('name_ar').notNull(),
    descriptionEn: text('description_en'),
    descriptionAr: text('description_ar'),
    price: real('price').notNull().default(0),
    estimatedDaysMin: integer('estimated_days_min').notNull().default(3),
    estimatedDaysMax: integer('estimated_days_max').notNull().default(7),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true)
  },
  (table) => [uniqueIndex('shipping_methods_code_uidx').on(table.code)]
)

export const coupons = sqliteTable(
  'coupons',
  {
    id: text('id').primaryKey(),
    code: text('code').notNull(),
    type: text('type', { enum: ['percent', 'fixed'] }).notNull(),
    value: real('value').notNull(),
    minSubtotal: real('min_subtotal').default(0),
    startsAt: integer('starts_at', { mode: 'timestamp_ms' }),
    endsAt: integer('ends_at', { mode: 'timestamp_ms' }),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    usageLimit: integer('usage_limit'),
    usedCount: integer('used_count').notNull().default(0)
  },
  (table) => [uniqueIndex('coupons_code_uidx').on(table.code)]
)

export const orders = sqliteTable(
  'orders',
  {
    id: text('id').primaryKey(),
    orderNumber: text('order_number').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    status: text('status', {
      enum: [
        'pending',
        'confirmed',
        'paid',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'refunded'
      ]
    })
      .notNull()
      .default('pending'),
    subtotal: real('subtotal').notNull(),
    discountTotal: real('discount_total').notNull().default(0),
    shippingTotal: real('shipping_total').notNull().default(0),
    taxTotal: real('tax_total').notNull().default(0),
    grandTotal: real('grand_total').notNull(),
    currency: text('currency').notNull().default('USD'),
    paymentMethod: text('payment_method').notNull().default('simulated_card'),
    paymentStatus: text('payment_status', {
      enum: ['pending', 'authorized', 'paid', 'failed', 'refunded']
    })
      .notNull()
      .default('pending'),
    shippingMethodId: text('shipping_method_id').references(() => shippingMethods.id),
    shippingMethod: text('shipping_method').notNull().default('standard'),
    shippingAddressJson: text('shipping_address_json').notNull(),
    couponCode: text('coupon_code'),
    idempotencyKey: text('idempotency_key'),
    notes: text('notes'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [
    uniqueIndex('orders_number_uidx').on(table.orderNumber),
    uniqueIndex('orders_idempotency_uidx').on(table.idempotencyKey),
    index('orders_user_idx').on(table.userId),
    index('orders_status_idx').on(table.status)
  ]
)

export const orderItems = sqliteTable(
  'order_items',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    variantId: text('variant_id'),
    productNameEn: text('product_name_en').notNull(),
    productNameAr: text('product_name_ar').notNull(),
    sku: text('sku'),
    quantity: integer('quantity').notNull(),
    unitPrice: real('unit_price').notNull(),
    lineTotal: real('line_total').notNull()
  },
  (table) => [index('order_items_order_idx').on(table.orderId)]
)

export const payments = sqliteTable(
  'payments',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    provider: text('provider', {
      enum: ['simulated_card', 'simulated_cod']
    }).notNull(),
    amount: real('amount').notNull(),
    currency: text('currency').notNull().default('USD'),
    status: text('status', {
      enum: ['pending', 'authorized', 'paid', 'failed', 'refunded']
    })
      .notNull()
      .default('pending'),
    reference: text('reference'),
    simulated: integer('simulated', { mode: 'boolean' }).notNull().default(true),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [index('payments_order_idx').on(table.orderId)]
)

export const newsletterSubscribers = sqliteTable(
  'newsletter_subscribers',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    locale: text('locale').notNull().default('en'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [uniqueIndex('newsletter_email_uidx').on(table.email)]
)

export const contactMessages = sqliteTable(
  'contact_messages',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    locale: text('locale').notNull().default('en'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`)
  },
  (table) => [index('contact_messages_created_idx').on(table.createdAt)]
)

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Product = typeof products.$inferSelect
export type Category = typeof categories.$inferSelect
export type Order = typeof orders.$inferSelect
export type Review = typeof reviews.$inferSelect
export type Role = typeof roles.$inferSelect
export type Permission = typeof permissions.$inferSelect
