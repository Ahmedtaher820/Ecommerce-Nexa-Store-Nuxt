export function useLocalized() {
  const { locale } = useI18n()

  function text(item: Record<string, unknown> | null | undefined, field: string): string {
    if (!item) return ''
    const arKey = `${field}Ar`
    const enKey = `${field}En`
    if (locale.value === 'ar' && typeof item[arKey] === 'string' && item[arKey]) {
      return String(item[arKey])
    }
    if (typeof item[enKey] === 'string') return String(item[enKey])
    if (typeof item[arKey] === 'string') return String(item[arKey])
    return ''
  }

  return { text, locale }
}
