/**
 * @description server/repositories/productsRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, asc, count, desc, eq, gte, like, lte, ne, or, sql } from 'drizzle-orm'
import { useDb } from '../database/client'
import {
  productImages,
  productSpecifications,
  productVariants,
  products,
  type Product
} from '../database/schema'
import type {
  ProductCreateInput,
  ProductListQuery,
  ProductUpdateInput
} from '../validation/product'
import { createId } from '../utils/id'
import { buildPaginationMeta, normalizePagination, type Paginated } from '../utils/pagination'

export type ProductWithRelations = Product & {
  images: (typeof productImages.$inferSelect)[]
  variants: (typeof productVariants.$inferSelect)[]
  specifications?: Array<{
    id: string
    productId: string
    keyEn: string
    keyAr: string
    valueEn: string
    valueAr: string
    sortOrder: number
  }>
}

function sortClause(sort: ProductListQuery['sort']) {
  switch (sort) {
    case 'price_asc':
      return asc(products.price)
    case 'price_desc':
      return desc(products.price)
    case 'rating':
      return desc(products.averageRating)
    case 'popularity':
      return desc(products.reviewCount)
    case 'newest':
    default:
      return desc(products.createdAt)
  }
}

export const productsRepository = {
  async related(productId: string, categoryId: string, limit = 4): Promise<ProductWithRelations[]> {
    const db = useDb()
    return db.query.products.findMany({
      where: and(eq(products.isActive, true), eq(products.categoryId, categoryId), ne(products.id, productId)),
      orderBy: [desc(products.averageRating)],
      limit,
      with: {
        images: { orderBy: [asc(productImages.sortOrder)] },
        variants: true
      }
    })
  },

  async list(query: ProductListQuery): Promise<Paginated<ProductWithRelations>> {
    const db = useDb()
    const { page, pageSize, offset, limit } = normalizePagination(query)
    const filters = [eq(products.isActive, true)]

    if (query.categoryId) filters.push(eq(products.categoryId, query.categoryId))
    if (query.minPrice !== undefined) filters.push(gte(products.price, query.minPrice))
    if (query.maxPrice !== undefined) filters.push(lte(products.price, query.maxPrice))
    if (query.minRating !== undefined) filters.push(gte(products.averageRating, query.minRating))
    if (query.brand) {
      const brandTerm = `%${query.brand}%`
      filters.push(or(like(products.brandEn, brandTerm), like(products.brandAr, brandTerm))!)
    }
    if (query.availability === 'in_stock') {
      filters.push(
        sql`EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = ${products.id} AND pv.stock > 0 AND pv.is_active = 1)`
      )
    }
    if (query.availability === 'out_of_stock') {
      filters.push(
        sql`NOT EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = ${products.id} AND pv.stock > 0 AND pv.is_active = 1)`
      )
    }
    if (query.featured) filters.push(eq(products.isFeatured, true))
    if (query.trending) filters.push(eq(products.isTrending, true))
    if (query.newArrival) filters.push(eq(products.isNewArrival, true))
    if (query.q) {
      const term = `%${query.q}%`
      filters.push(
        or(
          like(products.nameEn, term),
          like(products.nameAr, term),
          like(products.descriptionEn, term),
          like(products.descriptionAr, term),
          like(products.brandEn, term),
          like(products.brandAr, term),
          like(products.slug, term)
        )!
      )
    }
    if (query.category) {
      // resolved in service via category id; keep slug filter optional through join-less path
      filters.push(
        sql`${products.categoryId} IN (SELECT id FROM categories WHERE slug = ${query.category})`
      )
    }

    const where = and(...filters)
    const [totalRow] = await db.select({ value: count() }).from(products).where(where)
    const items = await db.query.products.findMany({
      where,
      orderBy: [sortClause(query.sort)],
      limit,
      offset,
      with: {
        images: {
          orderBy: [asc(productImages.sortOrder)]
        },
        variants: true
      }
    })

    return {
      items: items as ProductWithRelations[],
      meta: buildPaginationMeta(totalRow?.value || 0, page, pageSize)
    }
  },

  /**
   * @description Distinct brand labels for shop filters
   * @returns {Promise<Array<{ brandEn: string; brandAr: string }>>}
   */
  async listBrands(): Promise<Array<{ brandEn: string; brandAr: string }>> {
    const db = useDb()
    const rows = await db
      .selectDistinct({ brandEn: products.brandEn, brandAr: products.brandAr })
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.brandEn))
    return rows.filter((row) => Boolean(row.brandEn))
  },

  async findBySlug(slug: string): Promise<ProductWithRelations | undefined> {
    const db = useDb()
    const product = await db.query.products.findFirst({ where: eq(products.slug, slug) })
    if (!product) return undefined
    const images = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder))
    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, product.id))
    const specifications = await db
      .select()
      .from(productSpecifications)
      .where(eq(productSpecifications.productId, product.id))
      .orderBy(asc(productSpecifications.sortOrder))
    return { ...product, images, variants, specifications }
  },

  async findById(id: string): Promise<ProductWithRelations | undefined> {
    const db = useDb()
    const product = await db.query.products.findFirst({ where: eq(products.id, id) })
    if (!product) return undefined
    const images = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder))
    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, product.id))
    const specifications = await db
      .select()
      .from(productSpecifications)
      .where(eq(productSpecifications.productId, product.id))
      .orderBy(asc(productSpecifications.sortOrder))
    return { ...product, images, variants, specifications }
  },

  async create(input: ProductCreateInput): Promise<ProductWithRelations> {
    const db = useDb()
    const id = createId()
    const [product] = await db
      .insert(products)
      .values({
        id,
        slug: input.slug,
        categoryId: input.categoryId,
        nameEn: input.nameEn,
        nameAr: input.nameAr,
        descriptionEn: input.descriptionEn,
        descriptionAr: input.descriptionAr,
        price: input.price,
        compareAtPrice: input.compareAtPrice ?? null,
        isFeatured: input.isFeatured ?? false,
        isTrending: input.isTrending ?? false,
        isNewArrival: input.isNewArrival ?? true,
        isActive: input.isActive ?? true
      })
      .returning()

    if (!product) throw new Error('Failed to create product')

    for (const [index, image] of (input.images || []).entries()) {
      await db.insert(productImages).values({
        id: createId(),
        productId: id,
        url: image.url,
        altEn: image.altEn || null,
        altAr: image.altAr || null,
        sortOrder: image.sortOrder ?? index,
        isPrimary: image.isPrimary ?? index === 0
      })
    }

    for (const variant of input.variants || []) {
      await db.insert(productVariants).values({
        id: createId(),
        productId: id,
        sku: variant.sku,
        colorEn: variant.colorEn || null,
        colorAr: variant.colorAr || null,
        colorHex: variant.colorHex || null,
        size: variant.size || null,
        stock: variant.stock ?? 0,
        priceOverride: variant.priceOverride ?? null
      })
    }

    const created = await this.findById(id)
    if (!created) throw new Error('Failed to load created product')
    return created
  },

  async update(id: string, input: ProductUpdateInput): Promise<ProductWithRelations | undefined> {
    const db = useDb()
    const { images, variants: _variants, ...productFields } = input
    if (Object.keys(productFields).length) {
      await db
        .update(products)
        .set({ ...productFields, updatedAt: new Date() })
        .where(eq(products.id, id))
    }
    if (images) {
      await db.delete(productImages).where(eq(productImages.productId, id))
      for (const [index, image] of images.entries()) {
        await db.insert(productImages).values({
          id: createId(),
          productId: id,
          url: image.url,
          altEn: image.altEn || null,
          altAr: image.altAr || null,
          sortOrder: image.sortOrder ?? index,
          isPrimary: image.isPrimary ?? index === 0
        })
      }
    }
    return this.findById(id)
  },

  async remove(id: string): Promise<boolean> {
    const db = useDb()
    const result = await db.delete(products).where(eq(products.id, id)).returning()
    return result.length > 0
  },

  async updateRatingStats(productId: string, averageRating: number, reviewCount: number) {
    const db = useDb()
    await db
      .update(products)
      .set({ averageRating, reviewCount, updatedAt: new Date() })
      .where(eq(products.id, productId))
  }
}
