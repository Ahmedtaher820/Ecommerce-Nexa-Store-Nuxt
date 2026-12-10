export type PaginationInput = {
  page?: number
  pageSize?: number
}

export type PaginationMeta = {
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export type Paginated<T> = {
  items: T[]
  meta: PaginationMeta
}

/**
 * @description Normalize page/pageSize and compute SQL limit/offset
 */
export function normalizePagination(input: PaginationInput = {}, maxPageSize = 50) {
  const page = Math.max(1, Number(input.page) || 1)
  const pageSize = Math.min(maxPageSize, Math.max(1, Number(input.pageSize) || 12))
  const offset = (page - 1) * pageSize
  return { page, pageSize, offset, limit: pageSize }
}

/**
 * @description Build pagination meta from total count
 */
export function buildPaginationMeta(
  total: number,
  page: number,
  pageSize: number
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1
  }
}
