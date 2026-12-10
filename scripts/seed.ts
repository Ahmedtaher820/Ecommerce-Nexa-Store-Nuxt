import { resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { createClient } from '@libsql/client'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/libsql'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import * as schema from '../server/database/schema'
import {
  ALL_PERMISSION_KEYS,
  ROLE_PERMISSION_MAP
} from '../server/constants/permissions'

/**
 * @description Load .env key/value pairs into process.env when missing
 * @returns {void}
 */
function loadDotEnv() {
  const envPath = resolve(process.cwd(), '.env')
  if (!existsSync(envPath)) return
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx)
    const value = trimmed.slice(idx + 1)
    if (!process.env[key]) process.env[key] = value
  }
}

loadDotEnv()

const raw = process.env.DATABASE_URL || 'file:./data/nexa.db'
const dbPath = resolve(process.cwd(), raw.startsWith('file:') ? raw.slice(5) : raw)
const client = createClient({ url: `file:${dbPath}` })
const db = drizzle(client, { schema })

const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@nexa.local'
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123!'
const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@nexa.local'
const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer123!'

/**
 * @description Generate a UUID
 * @returns {string}
 */
function id() {
  return randomUUID()
}

const categoryDefs = [
  { slug: 'women', nameEn: 'Women', nameAr: 'نساء', sortOrder: 1 },
  { slug: 'men', nameEn: 'Men', nameAr: 'رجال', sortOrder: 2 },
  { slug: 'accessories', nameEn: 'Accessories', nameAr: 'إكسسوارات', sortOrder: 3 },
  { slug: 'beauty', nameEn: 'Beauty & Care', nameAr: 'الجمال والعناية', sortOrder: 4 },
  { slug: 'home', nameEn: 'Home & Living', nameAr: 'المنزل والمعيشة', sortOrder: 5 },
  { slug: 'shoes', nameEn: 'Shoes', nameAr: 'أحذية', sortOrder: 6 },
  { slug: 'bags', nameEn: 'Bags', nameAr: 'حقائب', sortOrder: 7 },
  { slug: 'jewelry', nameEn: 'Jewelry', nameAr: 'مجوهرات', sortOrder: 8 }
]

const productNames: Array<[string, string]> = [
  ['Silk Blouse', 'بلوزة حريرية'],
  ['Linen Trousers', 'بنطلون كتان'],
  ['Cashmere Sweater', 'كنزة كشمير'],
  ['Tailored Blazer', 'بليزر مفصل'],
  ['Cotton Shirt', 'قميص قطني'],
  ['Wool Coat', 'معطف صوف'],
  ['Classic Watch', 'ساعة كلاسيكية'],
  ['Leather Belt', 'حزام جلد'],
  ['Gold Hoops', 'حلق ذهب'],
  ['Ceramic Vase', 'مزهرية سيراميك'],
  ['Scented Candle', 'شمعة معطرة'],
  ['Face Serum', 'سيروم للوجه'],
  ['Body Oil', 'زيت للجسم'],
  ['Leather Sneakers', 'سنيكرز جلد'],
  ['Suede Loafers', 'حذاء شمواه'],
  ['Crossbody Bag', 'حقيبة كروس'],
  ['Tote Bag', 'حقيبة توت'],
  ['Pearl Necklace', 'عقد لؤلؤ'],
  ['Bracelet Set', 'طقم أساور'],
  ['Evening Clutch', 'كلاتش سهرة'],
  ['Midi Dress', 'فستان ميدي'],
  ['Wide Pants', 'بنطلون واسع'],
  ['Knit Cardigan', 'كارديجان'],
  ['Oxford Shirt', 'قميص أكسفورد'],
  ['Chino Shorts', 'شورت تشينو'],
  ['Denim Jacket', 'جاكيت دنيم'],
  ['Aviator Sunglasses', 'نظارة طيار'],
  ['Silk Scarf', 'وشاح حرير'],
  ['Desk Lamp', 'مصباح مكتب'],
  ['Throw Blanket', 'بطانية'],
  ['Night Cream', 'كريم ليلي'],
  ['Hand Cream', 'كريم يدين'],
  ['Ankle Boots', 'بوت كاحل'],
  ['Canvas Slides', 'سلايدز قماش'],
  ['Mini Backpack', 'حقيبة ظهر صغيرة'],
  ['Bucket Bag', 'حقيبة باكيت'],
  ['Signet Ring', 'خاتم'],
  ['Drop Earrings', 'أقراط متدلية'],
  ['Elegant Handbag', 'حقيبة أنيقة'],
  ['Travel Wallet', 'محفظة سفر']
]

/**
 * @description Seed RBAC, catalog, inventory, customers, reviews, orders, coupons
 * @returns {Promise<void>}
 */
async function main() {
  const roleIds = {
    super_admin: id(),
    admin: id(),
    customer: id()
  }

  await db.insert(schema.roles).values([
    {
      id: roleIds.super_admin,
      slug: 'super_admin',
      nameEn: 'Super Admin',
      nameAr: 'مشرف أعلى',
      descriptionEn: 'Full platform control including roles',
      descriptionAr: 'تحكم كامل بما في ذلك الأدوار'
    },
    {
      id: roleIds.admin,
      slug: 'admin',
      nameEn: 'Admin',
      nameAr: 'مشرف',
      descriptionEn: 'Manage catalog, orders, and moderation',
      descriptionAr: 'إدارة الكتالوج والطلبات والمراجعة'
    },
    {
      id: roleIds.customer,
      slug: 'customer',
      nameEn: 'Customer',
      nameAr: 'عميل',
      descriptionEn: 'Storefront shopper',
      descriptionAr: 'متسوق في المتجر'
    }
  ])

  const permissionRows = ALL_PERMISSION_KEYS.map((key) => ({
    id: id(),
    key,
    descriptionEn: key,
    descriptionAr: key
  }))
  await db.insert(schema.permissions).values(permissionRows)
  const permissionByKey = Object.fromEntries(permissionRows.map((row) => [row.key, row.id]))

  const rolePermissionRows = (
    Object.keys(ROLE_PERMISSION_MAP) as Array<keyof typeof ROLE_PERMISSION_MAP>
  ).flatMap((slug) =>
    ROLE_PERMISSION_MAP[slug].map((key) => {
      const permissionId = permissionByKey[key]
      if (!permissionId) throw new Error(`Missing permission id for ${key}`)
      return {
        id: id(),
        roleId: roleIds[slug],
        permissionId
      }
    })
  )
  await db.insert(schema.rolePermissions).values(rolePermissionRows)

  const superAdminId = id()
  const adminId = id()
  const customerIds: [string, string, string, string] = [id(), id(), id(), id()]

  await db.insert(schema.users).values([
    {
      id: superAdminId,
      email: 'superadmin@nexa.local',
      passwordHash: bcrypt.hashSync('SuperAdmin123!', 10),
      fullName: 'Nexa Super Admin',
      role: 'super_admin' as const,
      roleId: roleIds.super_admin
    },
    {
      id: adminId,
      email: adminEmail.toLowerCase(),
      passwordHash: bcrypt.hashSync(adminPassword, 10),
      fullName: 'Nexa Admin',
      role: 'admin' as const,
      roleId: roleIds.admin
    },
    {
      id: customerIds[0],
      email: customerEmail.toLowerCase(),
      passwordHash: bcrypt.hashSync(customerPassword, 10),
      fullName: 'Sara Customer',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000001'
    },
    {
      id: customerIds[1],
      email: 'layla@nexa.local',
      passwordHash: bcrypt.hashSync('Customer123!', 10),
      fullName: 'Layla Hassan',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000002'
    },
    {
      id: customerIds[2],
      email: 'omar@nexa.local',
      passwordHash: bcrypt.hashSync('Customer123!', 10),
      fullName: 'Omar Farid',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000003'
    },
    {
      id: customerIds[3],
      email: 'nouf@nexa.local',
      passwordHash: bcrypt.hashSync('Customer123!', 10),
      fullName: 'Nouf Alami',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000004'
    }
  ])

  const categoryIds: string[] = []
  for (const [index, def] of categoryDefs.entries()) {
    const categoryId = id()
    categoryIds.push(categoryId)
    await db.insert(schema.categories).values({
      id: categoryId,
      slug: def.slug,
      nameEn: def.nameEn,
      nameAr: def.nameAr,
      descriptionEn: `${def.nameEn} collection`,
      descriptionAr: `مجموعة ${def.nameAr}`,
      imageUrl: `/images/categories/category-${index + 1}.svg`,
      sortOrder: def.sortOrder,
      isActive: true
    })
  }

  const shippingStandardId = id()
  const shippingExpressId = id()
  await db.insert(schema.shippingMethods).values([
    {
      id: shippingStandardId,
      code: 'standard',
      nameEn: 'Standard Delivery',
      nameAr: 'توصيل عادي',
      descriptionEn: '3–5 business days',
      descriptionAr: '٣–٥ أيام عمل',
      price: 0,
      estimatedDaysMin: 3,
      estimatedDaysMax: 5
    },
    {
      id: shippingExpressId,
      code: 'express',
      nameEn: 'Express Delivery',
      nameAr: 'توصيل سريع',
      descriptionEn: '1–2 business days',
      descriptionAr: '١–٢ يوم عمل',
      price: 15,
      estimatedDaysMin: 1,
      estimatedDaysMax: 2
    }
  ])

  await db.insert(schema.coupons).values([
    {
      id: id(),
      code: 'WELCOME10',
      type: 'percent',
      value: 10,
      minSubtotal: 50,
      isActive: true,
      usageLimit: 1000
    },
    {
      id: id(),
      code: 'SAVE25',
      type: 'fixed',
      value: 25,
      minSubtotal: 120,
      isActive: true,
      usageLimit: 200
    },
    {
      id: id(),
      code: 'NEXA15',
      type: 'percent',
      value: 15,
      minSubtotal: 80,
      isActive: true,
      usageLimit: 500
    }
  ])

  const productIds: string[] = []
  const variantIds: string[] = []

  for (let i = 0; i < 40; i++) {
    const productId = id()
    productIds.push(productId)
    const namePair = productNames[i]!
    const nameEn = namePair[0]
    const nameAr = namePair[1]
    const categoryId = categoryIds[i % categoryIds.length]!
    const price = 39 + ((i * 17) % 220)
    const compareAt = i % 3 === 0 ? price + 40 : null
    const imageIndex = String(i + 1).padStart(2, '0')
    const slug = `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i + 1}`

    await db.insert(schema.products).values({
      id: productId,
      slug,
      categoryId,
      brandEn: 'Nexa',
      brandAr: 'نيكسـا',
      nameEn,
      nameAr,
      descriptionEn: `${nameEn} crafted for quiet luxury everyday wear.`,
      descriptionAr: `${nameAr} مصممة لأناقة هادئة للاستخدام اليومي.`,
      price,
      compareAtPrice: compareAt,
      isFeatured: i % 5 === 0,
      isTrending: i % 4 === 0,
      isNewArrival: i < 12,
      isBestSeller: i % 6 === 0,
      isActive: true,
      seoTitleEn: `${nameEn} | Nexa`,
      seoTitleAr: `${nameAr} | نيكسـا`,
      seoDescriptionEn: `Shop ${nameEn} at Nexa Store.`,
      seoDescriptionAr: `تسوق ${nameAr} من متجر نيكسـا.`
    })

    await db.insert(schema.productImages).values([
      {
        id: id(),
        productId,
        url: `/images/products/product-${imageIndex}.svg`,
        altEn: nameEn,
        altAr: nameAr,
        sortOrder: 0,
        isPrimary: true
      },
      {
        id: id(),
        productId,
        url: `/images/products/product-${String(((i + 7) % 40) + 1).padStart(2, '0')}.svg`,
        altEn: `${nameEn} alternate`,
        altAr: `${nameAr} بديل`,
        sortOrder: 1,
        isPrimary: false
      }
    ])

    await db.insert(schema.productSpecifications).values([
      {
        id: id(),
        productId,
        keyEn: 'Material',
        keyAr: 'الخامة',
        valueEn: i % 2 === 0 ? 'Premium cotton blend' : 'Soft leather',
        valueAr: i % 2 === 0 ? 'خليط قطن فاخر' : 'جلد ناعم',
        sortOrder: 1
      },
      {
        id: id(),
        productId,
        keyEn: 'Origin',
        keyAr: 'المنشأ',
        valueEn: 'Designed for Nexa',
        valueAr: 'مصمم لنيكسـا',
        sortOrder: 2
      }
    ])

    const colors = [
      { en: 'Ivory', ar: 'عاجي', hex: '#F7F3EE' },
      { en: 'Charcoal', ar: 'فحمي', hex: '#1A1A1A' },
      { en: 'Bronze', ar: 'برونزي', hex: '#C4A574' }
    ]
    for (const [cIndex, color] of colors.entries()) {
      const variantId = id()
      variantIds.push(variantId)
      const stock = 8 + ((i + cIndex * 3) % 40)
      await db.insert(schema.productVariants).values({
        id: variantId,
        productId,
        sku: `NX-${String(i + 1).padStart(3, '0')}-${color.en.slice(0, 3).toUpperCase()}`,
        colorEn: color.en,
        colorAr: color.ar,
        colorHex: color.hex,
        size: cIndex === 0 ? 'M' : cIndex === 1 ? 'L' : 'S',
        stock,
        isActive: true
      })
      const inventoryId = id()
      await db.insert(schema.inventory).values({
        id: inventoryId,
        variantId,
        quantity: stock,
        lowStockThreshold: 5
      })
      await db.insert(schema.inventoryMovements).values({
        id: id(),
        inventoryId,
        variantId,
        delta: stock,
        reason: 'seed',
        note: 'Initial stock',
        createdBy: adminId
      })
    }
  }

  // Sample paid orders + reviews for verified purchase flow
  for (let i = 0; i < 6; i++) {
    const orderId = id()
    const buyerId = customerIds[i % customerIds.length]!
    const productId = productIds[i]!
    const productName = productNames[i]!
    const unitPrice = 80 + i * 10
    await db.insert(schema.orders).values({
      id: orderId,
      orderNumber: `NX-SEED-${1000 + i}`,
      userId: buyerId,
      status: 'delivered',
      subtotal: unitPrice,
      discountTotal: 0,
      shippingTotal: 0,
      taxTotal: 0,
      grandTotal: unitPrice,
      paymentMethod: 'simulated_card',
      paymentStatus: 'paid',
      shippingMethodId: shippingStandardId,
      shippingMethod: 'standard',
      shippingAddressJson: JSON.stringify({
        fullName: 'Seed Customer',
        phone: '+966500000000',
        line1: 'King Fahd Rd',
        city: 'Riyadh',
        postalCode: '11564',
        country: 'SA'
      })
    })
    await db.insert(schema.orderItems).values({
      id: id(),
      orderId,
      productId,
      variantId: variantIds[i * 3]!,
      productNameEn: productName[0],
      productNameAr: productName[1],
      sku: `NX-${String(i + 1).padStart(3, '0')}-IVO`,
      quantity: 1,
      unitPrice,
      lineTotal: unitPrice
    })
    await db.insert(schema.payments).values({
      id: id(),
      orderId,
      provider: 'simulated_card',
      amount: unitPrice,
      status: 'paid',
      reference: `SIM-SEED-${i}`,
      simulated: true
    })
    await db.insert(schema.reviews).values({
      id: id(),
      productId,
      userId: buyerId,
      orderId,
      rating: 4 + (i % 2),
      title: 'Beautiful quality',
      body: 'Quiet luxury feel and excellent finishing. Would buy again.',
      isVerifiedPurchase: true,
      status: 'approved'
    })
  }

  await db.insert(schema.newsletterSubscribers).values([
    { id: id(), email: 'hello@nexa.local', locale: 'en' },
    { id: id(), email: 'مرحبا@example.com', locale: 'ar' }
  ])

  for (let i = 0; i < 6; i++) {
    await db
      .update(schema.products)
      .set({ averageRating: 4 + (i % 2), reviewCount: 1 })
      .where(eq(schema.products.id, productIds[i]!))
  }

  console.log('Seed complete')
  console.log(`Super Admin: superadmin@nexa.local / SuperAdmin123!`)
  console.log(`Admin: ${adminEmail} / ${adminPassword}`)
  console.log(`Customer: ${customerEmail} / ${customerPassword}`)
  console.log('Categories: 8 | Products: 40 | Customers: 4 | Coupons: 3')
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
