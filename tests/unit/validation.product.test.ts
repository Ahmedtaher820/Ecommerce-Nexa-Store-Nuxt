import { describe, expect, it } from 'vitest'
import { productCreateSchema, productListQuerySchema } from '../../server/validation/product'

describe('product validation', () => {
  it('parses list query with coercion', () => {
    const parsed = productListQuerySchema.parse({
      page: '2',
      pageSize: '8',
      minPrice: '10',
      sort: 'price_asc'
    })
    expect(parsed.page).toBe(2)
    expect(parsed.pageSize).toBe(8)
    expect(parsed.minPrice).toBe(10)
    expect(parsed.sort).toBe('price_asc')
  })

  it('rejects invalid slug on create', () => {
    const result = productCreateSchema.safeParse({
      slug: 'Invalid Slug',
      categoryId: '00000000-0000-0000-0000-000000000000',
      nameEn: 'Bag',
      nameAr: 'حقيبة',
      descriptionEn: 'A beautiful bag for everyday wear.',
      descriptionAr: 'حقيبة جميلة للاستخدام اليومي.',
      price: 100
    })
    expect(result.success).toBe(false)
  })
})
