// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('.', import.meta.url))
const publicDir = fileURLToPath(new URL('./public', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  srcDir: 'app',
  // Keep server/ at repo root (Nuxt would otherwise look under app/server when srcDir is set)
  serverDir: fileURLToPath(new URL('./server', import.meta.url)),
  rootDir,
  // Absolute public dir — relative "public" was not copied into `.output/public` with srcDir=app
  dir: {
    public: publicDir
  },
  devtools: { enabled: true },
  ssr: true,
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxt/image',
    '@nuxt/eslint',
    'nuxt-auth-utils',
    '@vueuse/motion'
  ],
  css: ['~/assets/css/main.css'],
  components: [
    {
      path: '~/components',
      pathPrefix: false
    }
  ],
  imports: {
    dirs: ['services', 'composables', 'utils', 'stores']
  },
  typescript: {
    strict: true,
    typeCheck: false
  },
  runtimeConfig: {
    session: {
      // overridden by NUXT_SESSION_PASSWORD
      password: '',
      // Production HTTPS should set NUXT_SESSION_COOKIE_SECURE=true.
      // Default false so local HTTP preview / Playwright APIRequestContext can store the cookie.
      cookie: {
        sameSite: 'lax' as const,
        secure: process.env.NUXT_SESSION_COOKIE_SECURE === 'true'
      }
    },
    databaseUrl: process.env.DATABASE_URL || 'file:./data/nexa.db',
    public: {
      appName: process.env.NUXT_PUBLIC_APP_NAME || 'Nexa Store',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    }
  },
  i18n: {
    locales: [
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json', dir: 'ltr' },
      { code: 'ar', language: 'ar-SA', name: 'العربية', file: 'ar.json', dir: 'rtl' }
    ],
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    lazy: true,
    langDir: 'locales',
    bundle: {
      optimizeTranslationDirective: false
    },
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'nexa_locale',
      redirectOn: 'root'
    },
    vueI18n: 'i18n.config.ts'
  },
  pinia: {
    storesDirs: ['./app/stores/**']
  },
  // Region pin: vercel.json → regions: ["fra1"] (near Turso eu-central-1)
  // Catalog API Cache-Control is set in handlers (SWR). ISR for storefront shells:
  routeRules: {
    '/': { isr: 60 },
    '/ar': { isr: 60 },
    '/api/health': { cache: false },
    '/api/setup/**': { cache: false }
  },
  app: {
    head: {
      title: 'Nexa Store',
      meta: [
        { name: 'description', content: 'Elevate Your Style — Nexa Store' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#1C1917' }
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap'
        }
      ]
    },
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' }
  }
})
