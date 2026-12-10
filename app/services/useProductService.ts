import type { ApiSuccess, PaginationMeta } from '~/interfaces/api'
import type { CategoryData, ProductCardData, ProductDetails } from '~/interfaces/product'
import { buildProductQuery } from '~/utils/formatMoney'

export default function useProductService() {
  const { API } = useApi()
  const contextPath = '/api/products'

  function list(params: Parameters<typeof buildProductQuery>[0] = {}) {
    return API<ApiSuccess<ProductCardData[]> & { meta?: PaginationMeta }>(contextPath, {
      query: buildProductQuery(params)
    })
  }

  function bySlug(slug: string) {
    return API<ApiSuccess<ProductDetails>>(`${contextPath}/${slug}`)
  }

  function related(slug: string) {
    return API<ApiSuccess<ProductCardData[]>>(`${contextPath}/${slug}/related`)
  }

  function categories() {
    return API<ApiSuccess<CategoryData[]>>('/api/categories')
  }

  return { list, bySlug, related, categories }
}
