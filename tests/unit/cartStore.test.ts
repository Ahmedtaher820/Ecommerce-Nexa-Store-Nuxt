import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCartStore } from '../../app/stores/CartStore'

describe('CartStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('tracks item count from quantities', () => {
    const store = useCartStore()
    store.setItems([
      { id: '1', productId: 'p1', quantity: 2, unitPrice: 10 },
      { id: '2', productId: 'p2', quantity: 3, unitPrice: 5 }
    ])
    expect(store.getItemsCount).toBe(5)
  })

  it('resets cart data', () => {
    const store = useCartStore()
    store.setItems([{ id: '1', productId: 'p1', quantity: 1, unitPrice: 10 }])
    store.resetCartData()
    expect(store.getItems).toEqual([])
  })
})
