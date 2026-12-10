import { computed, reactive } from 'vue'

export interface ProductFilterState {
  q: string
  categoryId: string
  sort: string
  minPrice: string
  maxPrice: string
  minRating: string
  brand: string
  availability: string
}

/**
 * @description Shared product listing filter state helpers
 * @param {Partial<ProductFilterState>} [initial]
 * @returns {{ filters: ProductFilterState, toQuery: Function, fromQuery: Function, clear: Function, activeCount: ComputedRef<number> }}
 */
export function useFilters(initial: Partial<ProductFilterState> = {}) {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const filters = reactive<ProductFilterState>({
    q: initial.q || '',
    categoryId: initial.categoryId || '',
    sort: initial.sort || 'newest',
    minPrice: initial.minPrice || '',
    maxPrice: initial.maxPrice || '',
    minRating: initial.minRating || '',
    brand: initial.brand || '',
    availability: initial.availability || ''
  })
  //#endregion

  /***************************************
   **** Section Computed Variables  ******
   **************************************/
  //#region Computed
  const activeCount = computed(() => {
    let count = 0
    if (filters.q) count += 1
    if (filters.categoryId) count += 1
    if (filters.minPrice) count += 1
    if (filters.maxPrice) count += 1
    if (filters.minRating) count += 1
    if (filters.brand) count += 1
    if (filters.availability) count += 1
    if (filters.sort && filters.sort !== 'newest') count += 1
    return count
  })
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Convert filters to a Nuxt route query object
   * @returns {Record<string, string>}
   */
  function toQuery(): Record<string, string> {
    const query: Record<string, string> = {}
    if (filters.q) query.q = filters.q
    if (filters.categoryId) query.categoryId = filters.categoryId
    if (filters.sort) query.sort = filters.sort
    if (filters.minPrice) query.minPrice = filters.minPrice
    if (filters.maxPrice) query.maxPrice = filters.maxPrice
    if (filters.minRating) query.minRating = filters.minRating
    if (filters.brand) query.brand = filters.brand
    if (filters.availability) query.availability = filters.availability
    return query
  }

  /**
   * @description Hydrate filters from a route query map
   * @param {Record<string, unknown>} query
   * @returns {void}
   */
  function fromQuery(query: Record<string, unknown>) {
    filters.q = String(query.q || '')
    filters.categoryId = String(query.categoryId || '')
    filters.sort = String(query.sort || 'newest')
    filters.minPrice = String(query.minPrice || '')
    filters.maxPrice = String(query.maxPrice || '')
    filters.minRating = String(query.minRating || '')
    filters.brand = String(query.brand || '')
    filters.availability = String(query.availability || '')
  }

  /**
   * @description Reset all filters to defaults
   * @returns {void}
   */
  function clear() {
    filters.q = ''
    filters.categoryId = ''
    filters.sort = 'newest'
    filters.minPrice = ''
    filters.maxPrice = ''
    filters.minRating = ''
    filters.brand = ''
    filters.availability = ''
  }
  //#endregion

  return { filters, toQuery, fromQuery, clear, activeCount }
}
