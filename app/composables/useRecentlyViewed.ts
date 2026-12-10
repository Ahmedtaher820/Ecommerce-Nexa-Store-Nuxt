import { computed, ref } from 'vue'
import type { ProductCardData } from '~/interfaces/product'

const STORAGE_KEY = 'nexa_recently_viewed'
const MAX = 8

/**
 * @description Persist recently viewed products in localStorage (client-only)
 * @returns {{ items: ComputedRef<ProductCardData[]>, track: Function, clear: Function }}
 */
export function useRecentlyViewed() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const items = ref<ProductCardData[]>([])
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Load recently viewed products from storage
   * @returns {void}
   */
  function load(): void {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      items.value = raw ? (JSON.parse(raw) as ProductCardData[]) : []
    } catch {
      items.value = []
    }
  }

  /**
   * @description Track a product view
   * @param {ProductCardData} product
   * @returns {void}
   */
  function track(product: ProductCardData): void {
    if (!import.meta.client || !product?.id) return
    const next = [product, ...items.value.filter((item) => item.id !== product.id)].slice(0, MAX)
    items.value = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  /**
   * @description Clear recently viewed products
   * @returns {void}
   */
  function clear(): void {
    items.value = []
    if (import.meta.client) localStorage.removeItem(STORAGE_KEY)
  }
  //#endregion

  if (import.meta.client) load()

  return { items: computed(() => items.value), track, clear, load }
}
