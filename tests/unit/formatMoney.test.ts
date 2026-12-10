import { describe, expect, it } from 'vitest'
import { buildProductQuery, formatMoney, localizedField } from '../../app/utils/formatMoney'

describe('formatMoney', () => {
  it('formats USD in English locale', () => {
    expect(formatMoney(129, 'en', 'USD')).toContain('129')
  })

  it('formats with Arabic locale tag', () => {
    const value = formatMoney(50, 'ar', 'USD')
    expect(value).toBeTruthy()
  })
})

describe('localizedField', () => {
  const item = { nameEn: 'Watch', nameAr: 'ساعة' }

  it('returns Arabic when locale is ar', () => {
    expect(localizedField(item, 'name', 'ar')).toBe('ساعة')
  })

  it('returns English otherwise', () => {
    expect(localizedField(item, 'name', 'en')).toBe('Watch')
  })
})

describe('buildProductQuery', () => {
  it('omits empty optional filters', () => {
    expect(buildProductQuery({ page: 2, q: 'bag' })).toEqual({ page: 2, q: 'bag' })
  })

  it('includes boolean flags only when true', () => {
    expect(buildProductQuery({ featured: true, trending: false })).toEqual({ featured: true })
  })

  it('includes rating, brand, and availability params', () => {
    expect(
      buildProductQuery({
        minRating: 4,
        brand: 'Nexa',
        availability: 'in_stock'
      })
    ).toEqual({ minRating: 4, brand: 'Nexa', availability: 'in_stock' })
  })
})

