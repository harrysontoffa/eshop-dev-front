import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    // Nuxt en mode dev charge beaucoup de modules (jusqu'à ~20 s pour hydrater une page à froid) :
    // on laisse plus de temps que les 4 s par défaut
    defaultCommandTimeout: 30000,
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
