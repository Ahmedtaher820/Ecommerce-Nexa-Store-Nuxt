export function formatMoney(amount: number, locale = 'en', currency = 'USD'): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-SA' : 'en-US', {
    style: 'currency',
    currency
  }).format(amount)
}

export function localizedField<T extends Record<string, unknown>>(
  item: T,
  field: string,
  locale: string
): string {
  const arKey = `${field}Ar`
  const enKey = `${field}En`
  if (locale === 'ar' && typeof item[arKey] === 'string' && item[arKey]) {
    return item[arKey] as string
  }
  if (typeof item[enKey] === 'string') return item[enKey] as string
  if (typeof item[arKey] === 'string') return item[arKey] as string
  return ''
}

export function buildProductQuery(params: {
  page?: number
  pageSize?: number
  q?: string
  category?: string
  categoryId?: string
  sort?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  brand?: string
  availability?: string
  featured?: boolean
  trending?: boolean
}): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = {}
  if (params.page) query.page = params.page
  if (params.pageSize) query.pageSize = params.pageSize
  if (params.q) query.q = params.q
  if (params.category) query.category = params.category
  if (params.categoryId) query.categoryId = params.categoryId
  if (params.sort) query.sort = params.sort
  if (params.minPrice !== undefined) query.minPrice = params.minPrice
  if (params.maxPrice !== undefined) query.maxPrice = params.maxPrice
  if (params.minRating !== undefined) query.minRating = params.minRating
  if (params.brand) query.brand = params.brand
  if (params.availability) query.availability = params.availability
  if (params.featured) query.featured = true
  if (params.trending) query.trending = true
  return query
}
