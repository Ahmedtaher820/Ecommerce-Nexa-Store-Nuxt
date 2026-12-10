import { formatMoney } from '~/utils/formatMoney'

/**
 * @description Locale-aware currency formatting helper
 * @returns {{ format: (amount: number, currency?: string) => string }}
 */
export function useMoney() {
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
   * @description Format a money amount for the active locale
   * @param {number} amount
   * @param {string} [currency='USD']
   * @returns {string}
   */
  function format(amount: number, currency = 'USD') {
    return formatMoney(amount, locale.value, currency)
  }
  //#endregion

  return { format }
}
