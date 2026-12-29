<template>
  <NuxtLayout>
    <section class="mx-auto max-w-2xl px-4 py-20 text-center">
      <p class="font-serif text-7xl text-primary">{{ error.statusCode }}</p>
      <h1 class="mt-4 font-serif text-3xl text-primary">{{ titre }}</h1>
      <p class="mt-4 text-base-content/70">{{ messageErreur }}</p>
      <button type="button" class="btn btn-primary mt-8" @click="retourAccueil()">Retour à l'accueil</button>
    </section>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

// Nuxt fournit l'erreur à cette page (URL inconnue ou createError)
const props = defineProps<{ error: NuxtError }>()

const titre = computed(() => props.error.statusCode === 404 ? 'Page introuvable' : 'Erreur du serveur')
const messageErreur = computed(() => props.error.statusCode === 404
  ? 'La page que vous cherchez n\'existe pas ou n\'est plus disponible.'
  : 'Le serveur a rencontré un problème. Réessayez dans quelques instants.')

// clearError efface l'erreur avant de changer de page
function retourAccueil() {
  clearError({ redirect: '/acceuil' })
}
</script>
