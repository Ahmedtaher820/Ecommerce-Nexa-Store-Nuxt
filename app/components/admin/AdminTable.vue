<script setup lang="ts">
/**
 * @description app/components/admin/AdminTable.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
defineProps<{
  columns: Array<{ key: string; label: string }>
  rows: Array<Record<string, unknown>>
  loading?: boolean
}>()
//#endregion
</script>

<template>
  <div class="overflow-x-auto rounded-sm border border-admin-border">
    <table class="min-w-full text-start text-sm">
      <thead class="bg-admin-sidebar text-cream/70">
        <tr>
          <th v-for="col in columns" :key="col.key" class="px-4 py-3 font-medium">{{ col.label }}</th>
          <th v-if="$slots.actions" class="px-4 py-3">{{ $t('admin.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="loading">
          <td :colspan="columns.length + 1" class="px-4 py-8 text-center text-cream/50">
            {{ $t('common.loading') }}
          </td>
        </tr>
        <tr v-for="(row, index) in rows" :key="String(row.id || index)" class="border-t border-admin-border">
          <td v-for="col in columns" :key="col.key" class="px-4 py-3 align-top">
            <slot :name="`cell-${col.key}`" :row="row">{{ row[col.key] }}</slot>
          </td>
          <td v-if="$slots.actions" class="px-4 py-3 align-top">
            <slot name="actions" :row="row" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
