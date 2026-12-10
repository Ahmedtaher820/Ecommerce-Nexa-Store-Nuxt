<script setup lang="ts">
/**
 * @description Contact page with Zod-validated form, FAQ block, and store info
 * @returns {void}
 */

/***************************************
 **** Section Variables Declaration ****
 **************************************/
//#region Variables
const { t, locale } = useI18n()
const contactService = useContactService()
const { fadeUp } = useMotionPresets()

const name = ref('')
const email = ref('')
const subject = ref('')
const message = ref('')
const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const fieldErrors = ref<Record<string, string>>({})

const faqs = computed(() => [
  { q: t('pages.contactFaq1q'), a: t('pages.contactFaq1a') },
  { q: t('pages.contactFaq2q'), a: t('pages.contactFaq2a') },
  { q: t('pages.contactFaq3q'), a: t('pages.contactFaq3a') }
])
//#endregion

/***************************************
 **** Section Functions Declaration ****
 **************************************/
//#region Functions
/**
 * @description Client-side field checks mirroring server Zod rules
 * @returns {boolean}
 */
function validateLocal(): boolean {
  const errors: Record<string, string> = {}
  if (name.value.trim().length < 2) errors.name = t('pages.contactErrorName')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    errors.email = t('pages.contactErrorEmail')
  }
  if (subject.value.trim().length < 3) errors.subject = t('pages.contactErrorSubject')
  if (message.value.trim().length < 10) errors.message = t('pages.contactErrorMessage')
  fieldErrors.value = errors
  return Object.keys(errors).length === 0
}

/**
 * @description Submit contact form to /api/contact
 * @returns {Promise<void>}
 */
async function onSubmit(): Promise<void> {
  successMessage.value = ''
  errorMessage.value = ''
  if (!validateLocal()) return
  loading.value = true
  try {
    await contactService.submit({
      name: name.value,
      email: email.value,
      subject: subject.value,
      message: message.value,
      locale: locale.value === 'ar' ? 'ar' : 'en'
    })
    successMessage.value = t('pages.contactSuccess')
    name.value = ''
    email.value = ''
    subject.value = ''
    message.value = ''
    fieldErrors.value = {}
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : t('errors.generic')
  } finally {
    loading.value = false
  }
}
//#endregion

/***************************************
 **** Section Meta Declaration  ******
 **************************************/
//#region Meta
useSeoMeta({
  title: () => `${t('nav.contact')} · Nexa`,
  description: () => t('pages.contactIntro')
})
//#endregion
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-12">
    <div v-motion="fadeUp" class="max-w-2xl">
      <h1 class="heading-display text-4xl md:text-5xl">{{ t('nav.contact') }}</h1>
      <p class="mt-4 text-charcoal/70">{{ t('pages.contactIntro') }}</p>
    </div>

    <div class="mt-12 grid gap-12 lg:grid-cols-2">
      <form class="space-y-4" data-testid="contact-form" @submit.prevent="onSubmit">
        <label class="block text-sm">
          <span>{{ t('pages.contactName') }}</span>
          <input
            v-model="name"
            data-testid="contact-name"
            class="mt-1 w-full rounded-sm border border-sand-200 bg-cream px-3 py-2"
            type="text"
            required
            autocomplete="name"
          >
          <span v-if="fieldErrors.name" class="mt-1 block text-xs text-red-600">{{ fieldErrors.name }}</span>
        </label>
        <label class="block text-sm">
          <span>{{ t('auth.email') }}</span>
          <input
            v-model="email"
            data-testid="contact-email"
            class="mt-1 w-full rounded-sm border border-sand-200 bg-cream px-3 py-2"
            type="email"
            required
            autocomplete="email"
          >
          <span v-if="fieldErrors.email" class="mt-1 block text-xs text-red-600">{{ fieldErrors.email }}</span>
        </label>
        <label class="block text-sm">
          <span>{{ t('pages.contactSubject') }}</span>
          <input
            v-model="subject"
            data-testid="contact-subject"
            class="mt-1 w-full rounded-sm border border-sand-200 bg-cream px-3 py-2"
            type="text"
            required
          >
          <span v-if="fieldErrors.subject" class="mt-1 block text-xs text-red-600">{{ fieldErrors.subject }}</span>
        </label>
        <label class="block text-sm">
          <span>{{ t('pages.contactMessage') }}</span>
          <textarea
            v-model="message"
            data-testid="contact-message"
            class="mt-1 min-h-32 w-full rounded-sm border border-sand-200 bg-cream px-3 py-2"
            required
          />
          <span v-if="fieldErrors.message" class="mt-1 block text-xs text-red-600">{{ fieldErrors.message }}</span>
        </label>
        <AppButton type="submit" :loading="loading" data-testid="contact-submit">
          {{ t('pages.contactSend') }}
        </AppButton>
        <p v-if="successMessage" class="text-sm text-emerald-700" data-testid="contact-success">{{ successMessage }}</p>
        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
      </form>

      <div class="space-y-10">
        <div>
          <h2 class="heading-display text-2xl">{{ t('pages.contactInfoTitle') }}</h2>
          <ul class="mt-4 space-y-2 text-sm text-charcoal/75">
            <li>{{ t('pages.contactEmail') }}: hello@nexa.store</li>
            <li>{{ t('pages.contactPhone') }}: +966 11 000 0000</li>
            <li>{{ t('pages.contactHours') }}</li>
            <li>{{ t('pages.contactAddress') }}</li>
          </ul>
        </div>
        <div>
          <h2 class="heading-display text-2xl">{{ t('pages.faqTitle') }}</h2>
          <div class="mt-4 space-y-4">
            <details
              v-for="(item, index) in faqs"
              :key="index"
              class="rounded-sm border border-sand-200 bg-cream-50 p-4"
            >
              <summary class="cursor-pointer font-medium text-charcoal">{{ item.q }}</summary>
              <p class="mt-2 text-sm text-charcoal/70">{{ item.a }}</p>
            </details>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
