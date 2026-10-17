// Signale aux tests e2e (Cypress) que Vue a fini d'hydrater la page
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:suspense:resolve', () => {
    document.documentElement.dataset.hydrated = 'true'
  })
})
