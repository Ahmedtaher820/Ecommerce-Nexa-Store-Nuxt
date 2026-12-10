<script setup lang="ts">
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
