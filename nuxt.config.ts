// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss', '@nuxt/fonts', '@nuxt/image', '@nuxt/eslint', '@nuxtjs/supabase'],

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
    // Koko Market API. The browser reaches it through /api/v1 (server/routes/api/v1). Override with NUXT_API_BASE.
    apiBase: 'https://kokomarket-api-dev.onrender.com',
  },

  compatibilityDate: '2025-07-15',

  postcss: {
    plugins: {
      // Not used, and Tailwind 3.4 has no package export Nuxt can resolve for it.
      'tailwindcss/nesting': false,
    },
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  fonts: {
    families: [{ name: 'Geist', provider: 'google', weights: [400, 500, 600, 700, 800] }],
  },

  // Reads SUPABASE_URL and SUPABASE_KEY (publishable key) from .env.
  supabase: {
    // Our own middleware (auth.global.ts) guards pages, because it also needs the admin profile.
    redirect: false,
    types: false,
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
  },
})
