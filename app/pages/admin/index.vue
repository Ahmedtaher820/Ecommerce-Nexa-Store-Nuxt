<script setup lang="ts">
/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
definePageMeta({
  layout: 'admin',
  middleware: ['admin']
})
//#endregion

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t } = useI18n()
//#endregion
</script>

<template>
  <section>
    <h1 class="font-display text-4xl">{{ t('admin.welcome') }}</h1>
    <p class="mt-3 text-cream/70">KPI charts and CRUD UI arrive in later milestones. Authz is enforced now.</p>
  </section>
</template>
