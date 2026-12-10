import { computed, ref, type ComputedRef } from 'vue'
import { defineStore } from 'pinia'

export type CartLine = {
  id: string
  productId: string
  quantity: number
  unitPrice: number
  name?: string
}

export const useCartStore = defineStore('cartStore', () => {
  /***************************************
   **** Section State Declaration ****
   **************************************/
  //#region State
  const items = ref<CartLine[]>([])
  const loading = ref<boolean>(false)
  //#endregion

  /***************************************
   **** Section Computed Getters ******
   **************************************/
  //#region Getters
  const getItems: ComputedRef<CartLine[]> = computed(() => items.value)
  const getItemsCount: ComputedRef<number> = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )
  const isLoading: ComputedRef<boolean> = computed(() => loading.value)
  //#endregion

  /***************************************
   **** Section Functions Declaration (Actions) ****
   **************************************/
  //#region Actions
  /**
   * @description Replace cart lines
   * @param {CartLine[]} payload
   * @returns {void}
   */
  function setItems(payload: CartLine[]): void {
    items.value = payload
  }

  /**
   * @description Set cart loading state
   * @param {boolean} value
   * @returns {void}
   */
  function setLoading(value: boolean): void {
    loading.value = value
  }

  /**
   * @description Clear cart lines
   * @returns {void}
   */
  function resetCartData(): void {
    items.value = []
  }
  //#endregion

  return {
    getItems,
    getItemsCount,
    isLoading,
    setItems,
    setLoading,
    resetCartData
  }
})
