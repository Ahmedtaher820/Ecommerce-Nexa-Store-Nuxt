import { resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import * as schema from '../server/database/schema'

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

function id() {
  return randomUUID()
}

async function main() {
  const adminId = id()
  const customerId = id()

  await db.insert(schema.users).values([
    {
      id: adminId,
      email: adminEmail.toLowerCase(),
      passwordHash: bcrypt.hashSync(adminPassword, 10),
      fullName: 'Nexa Admin',
      role: 'admin'
    },
    {
      id: customerId,
      email: customerEmail.toLowerCase(),
      passwordHash: bcrypt.hashSync(customerPassword, 10),
      fullName: 'Sara Customer',
      role: 'customer',
      phone: '+966500000001'
    }
  ])

  const categoryDefs = [
    {
      slug: 'women',
      nameEn: 'Women',
      nameAr: 'نساء',
      descriptionEn: 'Elevated essentials for her',
      descriptionAr: 'قطع أساسية أنيقة للنساء',
      sortOrder: 1
    },
    {
      slug: 'men',
      nameEn: 'Men',
      nameAr: 'رجال',
      descriptionEn: 'Refined wardrobe staples',
      descriptionAr: 'أساسيات أنيقة للرجال',
      sortOrder: 2
    },
    {
      slug: 'accessories',
      nameEn: 'Accessories',
      nameAr: 'إكسسوارات',
      descriptionEn: 'Bags, belts, and finishing touches',
      descriptionAr: 'حقائب وأحزمة ولمسات أخيرة',
      sortOrder: 3
    },
    {
      slug: 'beauty',
      nameEn: 'Beauty & Care',
      nameAr: 'الجمال والعناية',
      descriptionEn: 'Soft textures and daily rituals',
      descriptionAr: 'ملمس ناعم وطقوس يومية',
      sortOrder: 4
    },
    {
      slug: 'home-living',
      nameEn: 'Home & Living',
      nameAr: 'المنزل والمعيشة',
      descriptionEn: 'Quiet luxury for living spaces',
      descriptionAr: 'فخامة هادئة للمساحات',
      sortOrder: 5
    }
  ]

  const categoryIds: Record<string, string> = {}
  for (const cat of categoryDefs) {
    const catId = id()
    categoryIds[cat.slug] = catId
    await db.insert(schema.categories).values({
      id: catId,
      ...cat,
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
      isActive: true
    })
  }

  const productSeeds = [
    {
      slug: 'elegant-handbag',
      category: 'accessories',
      nameEn: 'Elegant Handbag',
      nameAr: 'حقيبة أنيقة',
      descriptionEn:
        'A structured cream handbag with gold hardware — soft leather feel and everyday capacity.',
      descriptionAr: 'حقيبة كريمية أنيقة بلمسات ذهبية — ملمس ناعم وسعة مناسبة للاستخدام اليومي.',
      price: 129,
      compareAtPrice: 169,
      featured: true,
      trending: true,
      colors: [
        { en: 'Cream', ar: 'كريمي', hex: '#EFE8DF' },
        { en: 'Charcoal', ar: 'فحمي', hex: '#1A1A1A' },
        { en: 'Tan', ar: 'بني فاتح', hex: '#C4A574' }
      ]
    },
    {
      slug: 'linen-blend-blouse',
      category: 'women',
      nameEn: 'Linen Blend Blouse',
      nameAr: 'بلوزة كتان',
      descriptionEn: 'Breathable blouse with relaxed sleeves and a clean collar.',
      descriptionAr: 'بلوزة خفيفة بأكمام مريحة وياقة نظيفة.',
      price: 89,
      compareAtPrice: 110,
      featured: true,
      trending: false,
      colors: [{ en: 'Ivory', ar: 'عاجي', hex: '#F7F3EE' }]
    },
    {
      slug: 'tailored-wool-coat',
      category: 'women',
      nameEn: 'Tailored Wool Coat',
      nameAr: 'معطف صوف مفصل',
      descriptionEn: 'Longline coat with soft structure for transitional weather.',
      descriptionAr: 'معطف طويل بقصة ناعمة لأجواء الانتقال بين الفصول.',
      price: 249,
      compareAtPrice: 299,
      featured: true,
      trending: true,
      colors: [{ en: 'Camel', ar: 'جملي', hex: '#C4A574' }]
    },
    {
      slug: 'minimal-leather-belt',
      category: 'accessories',
      nameEn: 'Minimal Leather Belt',
      nameAr: 'حزام جلد بسيط',
      descriptionEn: 'Slim belt with brushed metal buckle.',
      descriptionAr: 'حزام نحيف بإبزيم معدني مصقول.',
      price: 49,
      compareAtPrice: null as number | null,
      featured: false,
      trending: true,
      colors: [{ en: 'Black', ar: 'أسود', hex: '#111111' }]
    },
    {
      slug: 'everyday-oxford-shirt',
      category: 'men',
      nameEn: 'Everyday Oxford Shirt',
      nameAr: 'قميص أكسفورد يومي',
      descriptionEn: 'Crisp oxford cotton with a soft wash.',
      descriptionAr: 'قطن أكسفورد أنيق بغسلة ناعمة.',
      price: 79,
      compareAtPrice: 95,
      featured: false,
      trending: false,
      colors: [{ en: 'White', ar: 'أبيض', hex: '#FFFFFF' }]
    },
    {
      slug: 'ceramic-diffuser',
      category: 'home-living',
      nameEn: 'Ceramic Diffuser',
      nameAr: 'موزع عطر سيراميك',
      descriptionEn: 'Matte ceramic diffuser for calm interiors.',
      descriptionAr: 'موزع عطر سيراميك مطفي للمساحات الهادئة.',
      price: 59,
      compareAtPrice: 75,
      featured: true,
      trending: false,
      colors: [{ en: 'Sand', ar: 'رملي', hex: '#D6CBBE' }]
    },
    {
      slug: 'botanical-body-oil',
      category: 'beauty',
      nameEn: 'Botanical Body Oil',
      nameAr: 'زيت جسم نباتي',
      descriptionEn: 'Lightweight oil with warm sandalwood notes.',
      descriptionAr: 'زيت خفيف بنفحات خشب الصندل الدافئة.',
      price: 39,
      compareAtPrice: 48,
      featured: false,
      trending: true,
      colors: [] as Array<{ en: string; ar: string; hex: string }>
    },
    {
      slug: 'silk-scarf-noir',
      category: 'accessories',
      nameEn: 'Silk Scarf Noir',
      nameAr: 'وشاح حرير داكن',
      descriptionEn: 'Printed silk scarf with charcoal and tan motifs.',
      descriptionAr: 'وشاح حرير مطبوع بألوان فحمية وذهبية.',
      price: 69,
      compareAtPrice: 89,
      featured: true,
      trending: true,
      colors: [{ en: 'Noir', ar: 'داكن', hex: '#1A1A1A' }]
    }
  ]

  for (const p of productSeeds) {
    const productId = id()
    await db.insert(schema.products).values({
      id: productId,
      slug: p.slug,
      categoryId: categoryIds[p.category]!,
      nameEn: p.nameEn,
      nameAr: p.nameAr,
      descriptionEn: p.descriptionEn,
      descriptionAr: p.descriptionAr,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      isFeatured: p.featured,
      isTrending: p.trending,
      isNewArrival: true,
      isActive: true,
      averageRating: 4.5,
      reviewCount: 0
    })

    await db.insert(schema.productImages).values([
      {
        id: id(),
        productId,
        url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900',
        altEn: p.nameEn,
        altAr: p.nameAr,
        sortOrder: 0,
        isPrimary: true
      },
      {
        id: id(),
        productId,
        url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900',
        altEn: `${p.nameEn} detail`,
        altAr: `تفاصيل ${p.nameAr}`,
        sortOrder: 1,
        isPrimary: false
      }
    ])

    if (p.colors.length === 0) {
      await db.insert(schema.productVariants).values({
        id: id(),
        productId,
        sku: `${p.slug.toUpperCase()}-ONE`,
        stock: 25,
        isActive: true
      })
    } else {
      for (const color of p.colors) {
        await db.insert(schema.productVariants).values({
          id: id(),
          productId,
          sku: `${p.slug.toUpperCase()}-${color.en.toUpperCase().replace(/\s+/g, '')}`,
          colorEn: color.en,
          colorAr: color.ar,
          colorHex: color.hex,
          size: 'OS',
          stock: 20,
          isActive: true
        })
      }
    }
  }

  await db.insert(schema.addresses).values({
    id: id(),
    userId: customerId,
    label: 'home',
    fullName: 'Sara Customer',
    phone: '+966500000001',
    line1: 'King Fahd Road',
    line2: 'Apt 12',
    city: 'Riyadh',
    state: 'Riyadh',
    postalCode: '11564',
    country: 'SA',
    isDefault: true
  })

  await db.insert(schema.coupons).values({
    id: id(),
    code: 'NEXA30',
    type: 'percent',
    value: 30,
    minSubtotal: 50,
    isActive: true
  })

  console.log('Seed complete')
  console.log(`Admin: ${adminEmail} / ${adminPassword}`)
  console.log(`Customer: ${customerEmail} / ${customerPassword}`)
  client.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
