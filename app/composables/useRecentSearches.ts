import { computed, ref } from 'vue'

const STORAGE_KEY = 'nexa_recent_searches'
const MAX = 8

/**
 * @description Persist recent search queries in localStorage (client-only)
 * @returns {{ items: ComputedRef<string[]>, add: Function, clear: Function }}
 */
export function useRecentSearches() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const items = ref<string[]>([])
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Load recent searches from storage
   * @returns {void}
   */
  function load(): void {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      items.value = raw ? (JSON.parse(raw) as string[]) : []
    } catch {
      items.value = []
    }
  }

  /**
   * @description Add a query to recent searches
   * @param {string} q
   * @returns {void}
   */
  function add(q: string): void {
    const value = q.trim()
    if (!value || !import.meta.client) return
    const next = [value, ...items.value.filter((item) => item !== value)].slice(0, MAX)
    items.value = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  /**
   * @description Clear recent searches
   * @returns {void}
   */
  function clear(): void {
    items.value = []
    if (import.meta.client) localStorage.removeItem(STORAGE_KEY)
  }
  //#endregion

  if (import.meta.client) load()

  return { items: computed(() => items.value), add, clear, load }
}
