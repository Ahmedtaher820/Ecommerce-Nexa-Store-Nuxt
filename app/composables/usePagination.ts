import { computed, ref } from 'vue'

export interface PaginationState {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

/**
 * @description Client helper for pagination UI state synced with route queries
 * @param {number} [initialPage=1]
 * @param {number} [initialPageSize=12]
 * @returns {{ page: Ref<number>, pageSize: Ref<number>, total: Ref<number>, totalPages: ComputedRef<number>, setMeta: Function, setPage: Function }}
 */
export function usePagination(initialPage = 1, initialPageSize = 12) {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const page = ref(initialPage)
  const pageSize = ref(initialPageSize)
  const total = ref(0)
  //#endregion

  /***************************************
   **** Section Computed Variables  ******
   **************************************/
  //#region Computed
  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value) || 1))
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Apply meta returned from a paginated API response
   * @param {{ page?: number, pageSize?: number, total?: number, totalPages?: number }} meta
   * @returns {void}
   */
  function setMeta(meta: { page?: number; pageSize?: number; total?: number; totalPages?: number }) {
    if (meta.page) page.value = meta.page
    if (meta.pageSize) pageSize.value = meta.pageSize
    if (typeof meta.total === 'number') total.value = meta.total
  }

  /**
   * @description Jump to a page number
   * @param {number} next
   * @returns {void}
   */
  function setPage(next: number) {
    page.value = Math.min(Math.max(1, next), totalPages.value)
  }
  //#endregion

  return { page, pageSize, total, totalPages, setMeta, setPage }
}
