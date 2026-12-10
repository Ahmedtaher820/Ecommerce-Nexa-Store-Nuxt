import { describe, expect, it } from 'vitest'
import { useFilters } from '../../app/composables/useFilters'

describe('useFilters', () => {
  it('counts active filters', () => {
    const { filters, activeCount, clear } = useFilters()
    expect(activeCount.value).toBe(0)
    filters.q = 'bag'
    filters.categoryId = 'abc'
    expect(activeCount.value).toBe(2)
    clear()
    expect(activeCount.value).toBe(0)
  })

  it('round-trips query objects', () => {
    const { filters, toQuery, fromQuery } = useFilters()
    filters.q = 'watch'
    filters.sort = 'price_asc'
    filters.minRating = '4'
    filters.brand = 'Nexa'
    filters.availability = 'in_stock'
    const query = toQuery()
    expect(query).toEqual({
      q: 'watch',
      sort: 'price_asc',
      minRating: '4',
      brand: 'Nexa',
      availability: 'in_stock'
    })
    fromQuery({ q: 'coat', categoryId: 'c1', brand: 'Atelier Luna', availability: 'out_of_stock' })
    expect(filters.q).toBe('coat')
    expect(filters.categoryId).toBe('c1')
    expect(filters.brand).toBe('Atelier Luna')
    expect(filters.availability).toBe('out_of_stock')
  })
})

