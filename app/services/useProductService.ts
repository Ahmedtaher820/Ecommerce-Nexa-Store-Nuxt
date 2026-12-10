import type { ApiSuccess, PaginationMeta } from '~/interfaces/api'
import type { CategoryData, ProductCardData, ProductDetails } from '~/interfaces/product'
import { buildProductQuery } from '~/utils/formatMoney'

/**
 * @description Catalog HTTP service for products and categories
 * @returns {{ list: Function, bySlug: Function, related: Function, categories: Function }}
 */
export default function useProductService() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const { API } = useApi()
  const contextPath = '/api/products'
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description List products with filters and pagination
   * @param {Parameters<typeof buildProductQuery>[0]} params
   * @returns {Promise<ApiSuccess<ProductCardData[]> & { meta?: PaginationMeta }>}
   */
  function list(params: Parameters<typeof buildProductQuery>[0] = {}) {
    return API<ApiSuccess<ProductCardData[]> & { meta?: PaginationMeta }>(contextPath, {
      query: buildProductQuery(params)
    })
  }

  /**
   * @description Fetch a product by slug including variants/images/specs
   * @param {string} slug
   * @returns {Promise<ApiSuccess<ProductDetails>>}
   */
  function bySlug(slug: string) {
    return API<ApiSuccess<ProductDetails>>(`${contextPath}/${slug}`)
  }

  /**
   * @description Related products in the same category
   * @param {string} slug
   * @returns {Promise<ApiSuccess<ProductCardData[]>>}
   */
  function related(slug: string) {
    return API<ApiSuccess<ProductCardData[]>>(`${contextPath}/${slug}/related`)
  }

  /**
   * @description List active categories
   * @returns {Promise<ApiSuccess<CategoryData[]>>}
   */
  function categories() {
    return API<ApiSuccess<CategoryData[]>>('/api/categories')
  }
  //#endregion

  return { list, bySlug, related, categories }
}
