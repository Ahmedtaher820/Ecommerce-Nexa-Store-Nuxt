/**
 * @description Localized select / choice option lists for storefront and admin UI
 * @returns {Record<string, ComputedRef<AppSelectOption[]>>}
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { AppSelectOption } from '~/interfaces/ui'
import { SHIPPING_RATES } from '~/constants/pricing'
import {
  AVAILABILITY_FILTER_VALUES,
  COUPON_TYPE_VALUES,
  MIN_RATING_FILTER_VALUES,
  ORDER_STATUS_VALUES,
  PAYMENT_METHOD_VALUES,
  PRODUCT_SORT_VALUES,
  RATING_STAR_VALUES,
  REVIEW_SORT_VALUES,
  SHIPPING_METHOD_VALUES,
  type AvailabilityFilterValue,
  type MinRatingFilterValue,
  type ProductSortValue,
  type ReviewSortValue
} from '~/constants/selectOptions'

/**
 * @description Build reactive option lists with i18n labels
 * @returns {object} Named computed option arrays
 */
export function useSelectOptions() {
  /***************************************
   **** Section Variables Declaration ****
   **************************************/
  //#region Variables
  const { t } = useI18n()
  //#endregion

  /***************************************
   **** Section Computed Variables  ******
   **************************************/
  //#region Computed
  const productSortOptions = computed<AppSelectOption[]>(() =>
    PRODUCT_SORT_VALUES.map((value: ProductSortValue) => {
      const labels: Record<ProductSortValue, string> = {
        newest: t('shop.sortNewest'),
        price_asc: t('shop.sortPriceAsc'),
        price_desc: t('shop.sortPriceDesc'),
        rating: t('shop.sortRating'),
        popularity: t('shop.sortPopularity')
      }
      return { label: labels[value], value }
    })
  )

  const minRatingOptions = computed<AppSelectOption[]>(() =>
    MIN_RATING_FILTER_VALUES.map((value: MinRatingFilterValue) => {
      if (value === '') return { label: t('shop.anyRating'), value: '' }
      return { label: t('shop.ratingPlus', { n: value }), value }
    })
  )

  const availabilityOptions = computed<AppSelectOption[]>(() =>
    AVAILABILITY_FILTER_VALUES.map((value: AvailabilityFilterValue) => {
      const labels: Record<AvailabilityFilterValue, string> = {
        '': t('shop.anyAvailability'),
        in_stock: t('shop.inStock'),
        out_of_stock: t('shop.outOfStock')
      }
      return { label: labels[value], value }
    })
  )

  const reviewSortOptions = computed<AppSelectOption[]>(() =>
    REVIEW_SORT_VALUES.map((value: ReviewSortValue) => {
      const labels: Record<ReviewSortValue, string> = {
        newest: t('shop.reviewSortNewest'),
        oldest: t('shop.reviewSortOldest'),
        rating_high: t('shop.reviewSortHighest'),
        rating_low: t('shop.reviewSortLowest')
      }
      return { label: labels[value], value }
    })
  )

  const reviewRatingFilterOptions = computed<AppSelectOption[]>(() => [
    { label: t('shop.anyRating'), value: '' },
    ...RATING_STAR_VALUES.map((n) => ({
      label: t('shop.ratingStars', { n }),
      value: n
    }))
  ])

  const ratingValueOptions = computed<AppSelectOption[]>(() =>
    RATING_STAR_VALUES.map((n) => ({ label: String(n), value: n }))
  )

  const couponTypeOptions = computed<AppSelectOption[]>(() =>
    COUPON_TYPE_VALUES.map((value) => ({
      label: value === 'percent' ? t('admin.couponPercent') : t('admin.couponFixed'),
      value
    }))
  )

  const orderStatusOptions = computed<AppSelectOption[]>(() =>
    ORDER_STATUS_VALUES.map((value) => ({
      label: t(`admin.orderStatus.${value}`),
      value
    }))
  )

  const shippingMethodOptions = computed(() =>
    SHIPPING_METHOD_VALUES.map((value) => ({
      value,
      label: `${t(`checkout.${value}`)} (${SHIPPING_RATES[value]})`
    }))
  )

  const paymentMethodOptions = computed(() =>
    PAYMENT_METHOD_VALUES.map((value) => ({
      value,
      label: value === 'simulated_card' ? t('checkout.card') : t('checkout.cod')
    }))
  )

  const ratingStarLevels = computed(() => [...RATING_STAR_VALUES])
  //#endregion

  return {
    productSortOptions,
    minRatingOptions,
    availabilityOptions,
    reviewSortOptions,
    reviewRatingFilterOptions,
    ratingValueOptions,
    couponTypeOptions,
    orderStatusOptions,
    shippingMethodOptions,
    paymentMethodOptions,
    ratingStarLevels
  }
}
