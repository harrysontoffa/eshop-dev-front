<template>
  <section class="mx-auto max-w-4xl px-4 py-12 md:px-8 md:py-16">
    <p v-if="etat === 'envoi'" class="text-center text-base-content/70" role="status">Chargement…</p>

    <div v-else-if="etat === 'erreur'" class="text-center">
      <p class="text-error" role="alert">{{ messageErreur }}</p>
      <button type="button" class="btn btn-primary mt-6" @click="getPage()">Réessayer</button>
    </div>

    <article v-else-if="page">
      <h1 class="text-center font-serif text-4xl text-primary md:text-5xl">{{ page.titre }} </h1>
      <!-- whitespace-pre-line : garde les retours à la ligne saisis par l'admin -->
      <p class="mt-10 whitespace-pre-line text-base-content">{{ page.contenu }}</p>
    </article>
  </section>
</template>

<script setup lang="ts">
interface Page {
  idPage: string
  titre: string
  slug: string
  contenu: string
  typePage: string
}

// slug : identifiant de la page en base (ex. "cgv"), transmis par la page parente
const props = defineProps<{ slug: string }>()

const api = useApi()
const page = ref<Page | null>(null)
const messageErreur = ref('')
const etat = ref<'repos' | 'envoi' | 'succes' | 'erreur'>('repos')

async function getPage() {
  try {
    etat.value = 'envoi'
    messageErreur.value = ''
    page.value = await api<Page>(`/page/slug/${props.slug}`, { method: 'GET' })
    etat.value = 'succes'
  } catch (error) {
    etat.value = 'erreur'
    const statut = (error as { statusCode?: number }).statusCode

    // 404 et 500 : on affiche la page error.vue (fatal = page d'erreur en plein écran)
    if (statut === 404 || statut === 500) {
      throw createError({ statusCode: statut, message: `Impossible de charger la page ${props.slug}`, fatal: true })
    }

    if (statut === undefined) {
      // aucune réponse reçue : serveur éteint ou connexion coupée
      messageErreur.value = 'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.'
    } else {
      messageErreur.value = 'Une erreur est survenue. Réessayez dans quelques instants.'
    }
    console.error(error)
  }
}
// await : le serveur attend la réponse et peut renvoyer le vrai code 404 ou 500
await getPage()
</script>
