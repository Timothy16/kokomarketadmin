// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss', '@nuxt/fonts', '@nuxt/image', '@nuxt/eslint', '@sidebase/nuxt-auth'],

  components: [
    // Icons are named Icon*.vue already, so skip the "Icons" path prefix.
    { path: '~/components/icons', pathPrefix: false },
    '~/components',
  ],

  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      titleTemplate: '%s · Koko Market Admin',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#03291E' },
        // Internal tool: keep it out of search engines.
        { name: 'robots', content: 'noindex, nofollow' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Server only. Koko Market API; the browser reaches it through /api/v1 (server/api/v1). NUXT_API_BASE, required.
    apiBase: '',
    // Signs the NextAuth session cookie. NUXT_AUTH_SECRET, required.
    authSecret: '',
  },

  compatibilityDate: '2025-07-15',

  postcss: {
    plugins: {
      // Not used, and Tailwind 3.4 has no package export Nuxt can resolve for it.
      'tailwindcss/nesting': false,
    },
  },

  // Admin login: NextAuth (authjs) with the Koko Market API behind it. See server/api/auth/[...].ts.
  auth: {
    // The server reads the full URL from AUTH_ORIGIN (required in production, e.g. https://admin.kokomarket.com/api/auth).
    // The browser only uses the path.
    originEnvKey: 'AUTH_ORIGIN',
    baseURL: '/api/auth',
    provider: { type: 'authjs', trustHost: false, addDefaultCallbackUrl: true },
    // Every page needs a signed-in admin, except pages with definePageMeta({ auth: false }).
    globalAppMiddleware: true,
    // Access tokens last 1 hour. Checking the session runs the refresh on the server 10 minutes before expiry.
    sessionRefresh: { enablePeriodically: 5 * 60 * 1000, enableOnWindowFocus: true },
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  fonts: {
    families: [{ name: 'Geist', provider: 'google', weights: [400, 500, 600, 700, 800] }],
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
  },
})
