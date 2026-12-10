/**
 * @description server/handlers/categories/categoryHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { categoriesService } from '../../services/categoriesService'
import {
  categoryCreateSchema,
  categoryListQuerySchema,
  categoryUpdateSchema
} from '../../validation/category'
import { idParamSchema, slugParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams, parseQuery } from '../../utils/parse'
import { PERMISSIONS } from '../../constants/permissions'
import { requirePermission } from '../../utils/auth'
import { setPublicReadCache } from '../../utils/cacheHeaders'

export async function listCategoriesHandler(event: H3Event) {
  const query = parseQuery(event, categoryListQuerySchema)
  const result = await categoriesService.list(query)
  setPublicReadCache(event, 120)
  return ok(result.items, result.meta)
}

export async function getCategoryBySlugHandler(event: H3Event) {
  const { slug } = parseParams(event, slugParamSchema)
  setPublicReadCache(event, 120)
  return ok(await categoriesService.getBySlug(slug))
}

/**
 * @description Admin category list (permission-gated)
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function adminListCategoriesHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.CATEGORIES_MANAGE)
  const query = parseQuery(event, categoryListQuerySchema)
  const result = await categoriesService.list(query)
  return ok(result.items, result.meta)
}

export async function createCategoryHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.CATEGORIES_MANAGE)
  const input = await parseBody(event, categoryCreateSchema)
  const category = await categoriesService.create(input)
  setResponseStatus(event, 201)
  return ok(category)
}

export async function updateCategoryHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.CATEGORIES_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, categoryUpdateSchema)
  return ok(await categoriesService.update(id, input))
}

export async function deleteCategoryHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.CATEGORIES_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  return ok(await categoriesService.remove(id))
}
