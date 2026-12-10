<script setup lang="ts">
/**
 * @description Shop sidebar / drawer filters with URL-synced fields
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { CategoryData } from '~/interfaces/product'
import type { ProductFilterState } from '~/composables/useFilters'
import type { AppSelectOption } from '~/interfaces/ui'

/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = defineProps<{
  categories: CategoryData[]
  brands?: Array<{ label: string; value: string }>
  modelValue: ProductFilterState
}>()
//#endregion

/***************************************
 **** Section Emits Declaration ********
 **************************************/
//#region Emits
const emit = defineEmits<{ 'update:modelValue': [ProductFilterState]; apply: [] }>()
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
const { text } = useLocalized()
const {
  productSortOptions,
  minRatingOptions,
  availabilityOptions
} = useSelectOptions()
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const categoryOptions = computed<AppSelectOption[]>(() => [
  { label: t('shop.allCategories'), value: '' },
  ...props.categories.map((category) => ({
    label: text(category as unknown as Record<string, unknown>, 'name'),
    value: category.id
  }))
])

const brandOptions = computed<AppSelectOption[]>(() => [
  { label: t('shop.allBrands'), value: '' },
  ...(props.brands || []).map((brand) => ({
    label: brand.label,
    value: brand.value
  }))
])
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Emit a patched filter state object
 * @param {Partial<ProductFilterState>} partial
 * @returns {void}
 */
function patch(partial: Partial<ProductFilterState>) {
  emit('update:modelValue', { ...props.modelValue, ...partial })
}
//#endregion
</script>

<template>
  <form
    class="space-y-4 rounded-sm border border-sand-200 bg-cream-50 p-4"
    data-testid="product-filters"
    @submit.prevent="emit('apply')"
  >
    <AppInput
      :model-value="modelValue.q"
      :label="t('shop.search')"
      :placeholder="t('shop.searchPlaceholder')"
      data-testid="filter-q"
      @update:model-value="patch({ q: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.categoryId"
      :label="t('shop.category')"
      :options="categoryOptions"
      data-testid="filter-category"
      @update:model-value="patch({ categoryId: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.brand"
      :label="t('shop.brand')"
      :options="brandOptions"
      data-testid="filter-brand"
      @update:model-value="patch({ brand: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.sort"
      :label="t('shop.sort')"
      :options="productSortOptions"
      data-testid="filter-sort"
      @update:model-value="patch({ sort: String($event) })"
    />
    <div class="grid grid-cols-2 gap-3">
      <AppInput
        :model-value="modelValue.minPrice"
        :label="t('shop.minPrice')"
        type="number"
        data-testid="filter-min-price"
        @update:model-value="patch({ minPrice: String($event) })"
      />
      <AppInput
        :model-value="modelValue.maxPrice"
        :label="t('shop.maxPrice')"
        type="number"
        data-testid="filter-max-price"
        @update:model-value="patch({ maxPrice: String($event) })"
      />
    </div>
    <AppSelect
      :model-value="modelValue.minRating"
      :label="t('shop.minRating')"
      :options="minRatingOptions"
      data-testid="filter-rating"
      @update:model-value="patch({ minRating: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.availability"
      :label="t('shop.availability')"
      :options="availabilityOptions"
      data-testid="filter-availability"
      @update:model-value="patch({ availability: String($event) })"
    />
    <AppButton type="submit" block data-testid="filter-apply">{{ t('shop.applyFilters') }}</AppButton>
  </form>
</template>
