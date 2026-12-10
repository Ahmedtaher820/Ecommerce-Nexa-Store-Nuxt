/**
 * @description server/handlers/products/productHandlers.ts
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { H3Event } from 'h3'
import { productsService } from '../../services/productsService'
import {
  productCreateSchema,
  productListQuerySchema,
  productUpdateSchema
} from '../../validation/product'
import { idParamSchema, slugParamSchema } from '../../validation/common'
import { ok, parseBody, parseParams, parseQuery } from '../../utils/parse'
import { PERMISSIONS } from '../../constants/permissions'
import { requirePermission } from '../../utils/auth'
import { setPublicReadCache } from '../../utils/cacheHeaders'

export async function listProductsHandler(event: H3Event) {
  const query = parseQuery(event, productListQuerySchema)
  const result = await productsService.list(query)
  setPublicReadCache(event, 60)
  return ok(result.items, result.meta)
}

export async function getProductBySlugHandler(event: H3Event) {
  const { slug } = parseParams(event, slugParamSchema)
  const product = await productsService.getBySlug(slug)
  setPublicReadCache(event, 120)
  return ok(product)
}

/**
 * @description Admin product list (permission-gated)
 * @param {H3Event} event
 * @returns {Promise<unknown>}
 */
export async function adminListProductsHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.PRODUCTS_MANAGE)
  const query = parseQuery(event, productListQuerySchema)
  const result = await productsService.list(query)
  return ok(result.items, result.meta)
}

export async function createProductHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.PRODUCTS_MANAGE)
  const input = await parseBody(event, productCreateSchema)
  const product = await productsService.create(input)
  setResponseStatus(event, 201)
  return ok(product)
}

export async function updateProductHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.PRODUCTS_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  const input = await parseBody(event, productUpdateSchema)
  const product = await productsService.update(id, input)
  return ok(product)
}

export async function getRelatedProductsHandler(event: H3Event) {
  const { slug } = parseParams(event, slugParamSchema)
  return ok(await productsService.related(slug))
}

export async function deleteProductHandler(event: H3Event) {
  await requirePermission(event, PERMISSIONS.PRODUCTS_MANAGE)
  const { id } = parseParams(event, idParamSchema)
  return ok(await productsService.remove(id))
}
