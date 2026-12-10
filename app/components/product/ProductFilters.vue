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
      :options="[
        { label: t('shop.allCategories'), value: '' },
        ...categories.map((c) => ({
          label: text(c as unknown as Record<string, unknown>, 'name'),
          value: c.id
        }))
      ]"
      data-testid="filter-category"
      @update:model-value="patch({ categoryId: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.brand"
      :label="t('shop.brand')"
      :options="[
        { label: t('shop.allBrands'), value: '' },
        ...(brands || []).map((b) => ({ label: b.label, value: b.value }))
      ]"
      data-testid="filter-brand"
      @update:model-value="patch({ brand: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.sort"
      :label="t('shop.sort')"
      :options="[
        { label: t('shop.sortNewest'), value: 'newest' },
        { label: t('shop.sortPriceAsc'), value: 'price_asc' },
        { label: t('shop.sortPriceDesc'), value: 'price_desc' },
        { label: t('shop.sortRating'), value: 'rating' },
        { label: t('shop.sortPopularity'), value: 'popularity' }
      ]"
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
      :options="[
        { label: t('shop.anyRating'), value: '' },
        { label: '4+', value: '4' },
        { label: '3+', value: '3' },
        { label: '2+', value: '2' }
      ]"
      data-testid="filter-rating"
      @update:model-value="patch({ minRating: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.availability"
      :label="t('shop.availability')"
      :options="[
        { label: t('shop.anyAvailability'), value: '' },
        { label: t('shop.inStock'), value: 'in_stock' },
        { label: t('shop.outOfStock'), value: 'out_of_stock' }
      ]"
      data-testid="filter-availability"
      @update:model-value="patch({ availability: String($event) })"
    />
    <AppButton type="submit" block data-testid="filter-apply">{{ t('shop.applyFilters') }}</AppButton>
  </form>
</template>
