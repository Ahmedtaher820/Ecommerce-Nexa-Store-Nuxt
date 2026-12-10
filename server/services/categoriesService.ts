/**
 * @description server/services/categoriesService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { categoriesRepository } from '../repositories/categoriesRepository'
import type {
  CategoryCreateInput,
  CategoryListQuery,
  CategoryUpdateInput
} from '../validation/category'
import { conflict, notFound } from '../utils/errors'

export const categoriesService = {
  async list(query: CategoryListQuery) {
    return categoriesRepository.list(query)
  },

  async getBySlug(slug: string) {
    const category = await categoriesRepository.findBySlug(slug)
    if (!category) throw notFound('Category not found')
    return category
  },

  async create(input: CategoryCreateInput) {
    const existing = await categoriesRepository.findBySlug(input.slug)
    if (existing) throw conflict('Category slug already exists')
    return categoriesRepository.create(input)
  },

  async update(id: string, input: CategoryUpdateInput) {
    const existing = await categoriesRepository.findById(id)
    if (!existing) throw notFound('Category not found')
    if (input.slug && input.slug !== existing.slug) {
      const slugTaken = await categoriesRepository.findBySlug(input.slug)
      if (slugTaken) throw conflict('Category slug already exists')
    }
    const updated = await categoriesRepository.update(id, input)
    if (!updated) throw notFound('Category not found')
    return updated
  },

  async remove(id: string) {
    const ok = await categoriesRepository.remove(id)
    if (!ok) throw notFound('Category not found')
    return { success: true }
  }
}
