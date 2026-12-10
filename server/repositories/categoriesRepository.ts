/**
 * @description server/repositories/categoriesRepository.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { and, count, desc, eq, like, or } from 'drizzle-orm'
import { useDb } from '../database/client'
import { categories, type Category } from '../database/schema'
import type { CategoryCreateInput, CategoryListQuery, CategoryUpdateInput } from '../validation/category'
import { createId } from '../utils/id'
import { buildPaginationMeta, normalizePagination, type Paginated } from '../utils/pagination'

export const categoriesRepository = {
  async list(query: CategoryListQuery): Promise<Paginated<Category>> {
    const db = useDb()
    const { page, pageSize, offset, limit } = normalizePagination(query)
    const filters = []

    if (query.activeOnly !== false) {
      filters.push(eq(categories.isActive, true))
    }
    if (query.q) {
      const term = `%${query.q}%`
      filters.push(
        or(
          like(categories.nameEn, term),
          like(categories.nameAr, term),
          like(categories.slug, term)
        )!
      )
    }

    const where = filters.length ? and(...filters) : undefined

    const [totalRow] = await db.select({ value: count() }).from(categories).where(where)
    const items = await db
      .select()
      .from(categories)
      .where(where)
      .orderBy(categories.sortOrder, desc(categories.createdAt))
      .limit(limit)
      .offset(offset)

    return {
      items,
      meta: buildPaginationMeta(totalRow?.value || 0, page, pageSize)
    }
  },

  async findBySlug(slug: string): Promise<Category | undefined> {
    const db = useDb()
    return db.query.categories.findFirst({ where: eq(categories.slug, slug) })
  },

  async findById(id: string): Promise<Category | undefined> {
    const db = useDb()
    return db.query.categories.findFirst({ where: eq(categories.id, id) })
  },

  async create(input: CategoryCreateInput): Promise<Category> {
    const db = useDb()
    const [row] = await db
      .insert(categories)
      .values({
        id: createId(),
        slug: input.slug,
        nameEn: input.nameEn,
        nameAr: input.nameAr,
        descriptionEn: input.descriptionEn || null,
        descriptionAr: input.descriptionAr || null,
        imageUrl: input.imageUrl || null,
        sortOrder: input.sortOrder ?? 0,
        isActive: input.isActive ?? true
      })
      .returning()
    if (!row) throw new Error('Failed to create category')
    return row
  },

  async update(id: string, input: CategoryUpdateInput): Promise<Category | undefined> {
    const db = useDb()
    const [row] = await db
      .update(categories)
      .set({
        ...input,
        descriptionEn: input.descriptionEn === undefined ? undefined : input.descriptionEn,
        descriptionAr: input.descriptionAr === undefined ? undefined : input.descriptionAr,
        imageUrl: input.imageUrl === undefined ? undefined : input.imageUrl
      })
      .where(eq(categories.id, id))
      .returning()
    return row
  },

  async remove(id: string): Promise<boolean> {
    const db = useDb()
    const result = await db.delete(categories).where(eq(categories.id, id)).returning()
    return result.length > 0
  }
}
