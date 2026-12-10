<script setup lang="ts">
/**
 * @description app/components/product/ProductFilters.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import type { CategoryData } from '~/interfaces/product'
/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = defineProps<{
  categories: CategoryData[]
  modelValue: {
    q: string
    categoryId: string
    sort: string
    minPrice: string
    maxPrice: string
    minRating?: string
  }
}>()
//#endregion

/***************************************
 **** Section Emits Declaration ********
 **************************************/
//#region Emits
const emit = defineEmits<{ 'update:modelValue': [typeof props.modelValue]; apply: [] }>()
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
function patch(partial: Partial<typeof props.modelValue>) {
  emit('update:modelValue', { ...props.modelValue, ...partial })
}
//#endregion
</script>

<template>
  <form class="space-y-4 rounded-sm border border-sand-200 bg-cream-50 p-4" @submit.prevent="emit('apply')">
    <AppInput
      :model-value="modelValue.q"
      :label="t('shop.search')"
      :placeholder="t('shop.searchPlaceholder')"
      @update:model-value="patch({ q: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.categoryId"
      :label="t('shop.category')"
      :options="[
        { label: t('shop.allCategories'), value: '' },
        ...categories.map((c) => ({ label: text(c as unknown as Record<string, unknown>, 'name'), value: c.id }))
      ]"
      @update:model-value="patch({ categoryId: String($event) })"
    />
    <AppSelect
      :model-value="modelValue.sort"
      :label="t('shop.sort')"
      :options="[
        { label: t('shop.sortNewest'), value: 'newest' },
        { label: t('shop.sortPriceAsc'), value: 'price_asc' },
        { label: t('shop.sortPriceDesc'), value: 'price_desc' },
        { label: t('shop.sortRating'), value: 'rating' }
      ]"
      @update:model-value="patch({ sort: String($event) })"
    />
    <div class="grid grid-cols-2 gap-3">
      <AppInput
        :model-value="modelValue.minPrice"
        :label="t('shop.minPrice')"
        type="number"
        @update:model-value="patch({ minPrice: String($event) })"
      />
      <AppInput
        :model-value="modelValue.maxPrice"
        :label="t('shop.maxPrice')"
        type="number"
        @update:model-value="patch({ maxPrice: String($event) })"
      />
    </div>
    <AppButton type="submit" block>{{ t('shop.applyFilters') }}</AppButton>
  </form>
</template>
