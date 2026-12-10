/**
 * @description server/services/productsService.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { productsRepository } from '../repositories/productsRepository'
import { categoriesRepository } from '../repositories/categoriesRepository'
import type {
  ProductCreateInput,
  ProductListQuery,
  ProductUpdateInput
} from '../validation/product'
import { notFound, conflict } from '../utils/errors'

export const productsService = {
  async list(query: ProductListQuery) {
    return productsRepository.list(query)
  },

  async getBySlug(slug: string) {
    const product = await productsRepository.findBySlug(slug)
    if (!product || !product.isActive) throw notFound('Product not found')
    return product
  },

  async getById(id: string) {
    const product = await productsRepository.findById(id)
    if (!product) throw notFound('Product not found')
    return product
  },

  async create(input: ProductCreateInput) {
    const category = await categoriesRepository.findById(input.categoryId)
    if (!category) throw notFound('Category not found')
    const existing = await productsRepository.findBySlug(input.slug)
    if (existing) throw conflict('Product slug already exists')
    return productsRepository.create(input)
  },

  async update(id: string, input: ProductUpdateInput) {
    const existing = await productsRepository.findById(id)
    if (!existing) throw notFound('Product not found')
    if (input.slug && input.slug !== existing.slug) {
      const slugTaken = await productsRepository.findBySlug(input.slug)
      if (slugTaken) throw conflict('Product slug already exists')
    }
    if (input.categoryId) {
      const category = await categoriesRepository.findById(input.categoryId)
      if (!category) throw notFound('Category not found')
    }
    const updated = await productsRepository.update(id, input)
    if (!updated) throw notFound('Product not found')
    return updated
  },

  async related(slug: string) {
    const product = await productsRepository.findBySlug(slug)
    if (!product || !product.isActive) throw notFound('Product not found')
    return productsRepository.related(product.id, product.categoryId, 4)
  },

  async remove(id: string) {
    const ok = await productsRepository.remove(id)
    if (!ok) throw notFound('Product not found')
    return { success: true }
  }
}
