import { describe, expect, it } from 'vitest'
import { localizedField } from '../../app/utils/formatMoney'

describe('localizedField edge cases', () => {
  it('falls back to English when Arabic is empty', () => {
    expect(localizedField({ nameEn: 'Bag', nameAr: '' }, 'name', 'ar')).toBe('Bag')
  })

  it('returns empty string for missing fields', () => {
    expect(localizedField({}, 'name', 'en')).toBe('')
  })
})
