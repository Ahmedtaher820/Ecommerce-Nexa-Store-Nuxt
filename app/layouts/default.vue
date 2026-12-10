<script setup lang="ts">
/**
 * @description app/layouts/default.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
// Storefront chrome only
//#endregion
</script>

<template>
  <div class="min-h-screen bg-cream text-charcoal">
    <StoreHeader />
    <main>
      <slot />
    </main>
    <StoreFooter />
  </div>
</template>
