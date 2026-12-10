/**
 * @description Resolve bilingual `*En` / `*Ar` fields against the active locale
 * @returns {{ text: Function, locale: Ref<string> }}
 */
export function useLocalized() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const { locale } = useI18n()
  //#endregion

  /***************************************
   **** Section Functions Declaration ****
   **************************************/
  //#region Functions
  /**
   * @description Pick the localized string for a bilingual field stem (e.g. `name`)
   * @param {Record<string, unknown> | null | undefined} item
   * @param {string} field
   * @returns {string}
   */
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
  //#endregion

  return { text, locale }
}
