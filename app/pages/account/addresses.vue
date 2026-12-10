<script setup lang="ts">
/**
 * @description app/pages/account/addresses.vue
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

definePageMeta({ middleware: ['auth'] })
const { t } = useI18n()
const accountService = useAccountService()
const items = ref<Array<Record<string, unknown>>>([])
const form = reactive({
  fullName: '',
  phone: '',
  line1: '',
  city: '',
  postalCode: '',
  country: 'SA',
  label: 'home',
  isDefault: false
})
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const res = await accountService.addresses()
    items.value = res.data || []
  } finally {
    loading.value = false
  }
}

async function create() {
  await accountService.createAddress({ ...form })
  Object.assign(form, { fullName: '', phone: '', line1: '', city: '', postalCode: '', isDefault: false })
  await load()
}

async function remove(id: string) {
  await accountService.deleteAddress(id)
  await load()
}

onMounted(load)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="heading-display text-4xl">{{ t('account.addresses') }}</h1>
    <div class="mt-8 grid gap-8 lg:grid-cols-2">
      <div class="space-y-3">
        <AppEmptyState v-if="!loading && !items.length" :title="t('account.noAddresses')" />
        <article v-for="item in items" :key="String(item.id)" class="rounded-sm border border-sand-200 p-4">
          <p class="font-medium">{{ item.fullName }} <AppBadge v-if="item.isDefault">{{ t('account.default') }}</AppBadge></p>
          <p class="mt-1 text-sm text-charcoal/70">{{ item.line1 }}, {{ item.city }} {{ item.postalCode }}</p>
          <button type="button" class="mt-3 text-xs underline" @click="remove(String(item.id))">{{ t('admin.delete') }}</button>
        </article>
      </div>
      <form class="space-y-3 rounded-sm border border-sand-200 p-4" @submit.prevent="create">
        <AppInput v-model="form.fullName" :label="t('auth.fullName')" required />
        <AppInput v-model="form.phone" label="Phone" required />
        <AppInput v-model="form.line1" label="Address" required />
        <AppInput v-model="form.city" label="City" required />
        <AppInput v-model="form.postalCode" label="Postal code" required />
        <AppButton type="submit">{{ t('checkout.addAddress') }}</AppButton>
      </form>
    </div>
  </section>
</template>
