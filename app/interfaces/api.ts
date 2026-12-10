export interface ApiSuccess<T> {
  data: T
  meta?: unknown
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}
