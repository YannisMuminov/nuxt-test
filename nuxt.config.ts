// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  routeRules: {
    '/': { redirect: '/main' },
  },
  modules: ['@nuxt/eslint'],
  css: ['~/assets/style/global.css']
})