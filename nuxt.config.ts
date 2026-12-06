import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  
  
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  vite: {plugins: [tailwindcss()]},
  modules: ['@nuxt/icon', '@nuxt/fonts'],
  fonts: {
    families: [
      { name: 'Cormorant Garamond', provider: 'google' },
      { name: 'DM Sans', provider: 'google' }
    ]
  },
  
  runtimeConfig: {
    public: {apiBase: ''}
  }
})

