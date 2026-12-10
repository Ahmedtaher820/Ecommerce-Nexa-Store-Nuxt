import { formatMoney } from '~/utils/formatMoney'

export function useMoney() {
  const { locale } = useI18n()
  function format(amount: number, currency = 'USD') {
    return formatMoney(amount, locale.value, currency)
  }
  return { format }
}
