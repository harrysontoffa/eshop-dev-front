<template>
  <!-- Mobile : filtres au-dessus des produits ; grand écran : barre latérale -->
  <div class="flex flex-col gap-6 px-4 py-6 lg:flex-row lg:items-start">

    <!-- Barre des filtres (filtrage en temps réel, voir produitsFiltres) -->
    <AppFiltresCatalogue
      v-model:origines="originesCochees"
      v-model:producteurs="producteursCoches"
      v-model:id-labels="labelsCoches"
      v-model:prix-min="prixMin"
      v-model:prix-max="prixMax"
      :produits="produits"
      :labels="labels"
      :chargement-labels="chargementLabels"
      :erreur-labels="erreurLabels"
      :prix-borne-min="bornesPrix.min"
      :prix-borne-max="bornesPrix.max"
      @reinitialiser="reinitialiser"
    />

    <!-- Contenu principal -->
    <section class="min-w-0 flex-1">
      <h1 ref="titre" class="scroll-mt-6 text-2xl text-base-content">{{ produitsFiltres.length }} produits</h1>

      <!-- Catégories + tri -->
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2" role="group" aria-label="Catégories">
          <button
            v-for="categorie in categories"
            :key="categorie.idCategorie"
            type="button"
            class="rounded-full border px-4 py-1 text-sm transition"
            :class="categorieActive === categorie.idCategorie
              ? 'border-primary bg-primary text-primary-content'
              : 'border-base-content/40 text-base-content hover:border-primary'"
            :aria-pressed="categorieActive === categorie.idCategorie"
            @click="categorieActive = categorie.idCategorie"
          >
            {{ categorie.nom }}
          </button>
        </div>

        <label class="flex items-center gap-2 rounded-full border border-base-content/40 px-4 py-1 text-sm">
          <Icon name="lucide:filter" class="size-4" />
          <span class="sr-only">Trier par</span>
          <select v-model="tri" class="bg-transparent outline-none">
            <option value="popularite">Trier par : popularité</option>
            <option value="prix-asc">Trier par : prix croissant</option>
            <option value="prix-desc">Trier par : prix décroissant</option>
          </select>
        </label>
      </div>

      <p v-if="messageErreur" class="mt-4 text-error">{{ messageErreur }}</p>
      <!-- Zone de hauteur fixe (LIGNES rangées de cartes) : la pagination en dessous ne bouge jamais,
           même sur une page incomplète, pendant le chargement ou quand il n'y a aucun résultat -->
      <div ref="zoneGrille" :style="{ minHeight: `${HAUTEUR_ZONE}px` }">
        <!-- Changement de page / catégorie : l'ancienne grille s'efface, la nouvelle se dévoile carte par carte -->
        <div :style="{ '--sens': sens }">
          <Transition
            name="grille"
            mode="out-in"
            appear
            :duration="animations ? { enter: 1300, leave: 520 } : 0"
            @before-enter="numeroterCartes"
            @before-leave="numeroterCartes"
          >
            <!-- grid! : remplace le flex-wrap d'AppCatalogue par une grille de "colonnes" colonnes réparties sur toute la largeur -->
            <AppCatalogue
              v-if="produitsFiltres.length"
              :key="cleGrille"
              :produits="produitsPage"
              class="grid! justify-between"
              :style="{ gridTemplateColumns: `repeat(${colonnes}, ${LARGEUR_CARTE}px)` }"
            ></AppCatalogue>
          </Transition>
        </div>

        <!-- Aucun résultat avec les filtres choisis -->
        <div v-if="produits.length && !produitsFiltres.length" class="mt-8 flex flex-col items-center gap-3 text-center" role="status">
          <Icon name="lucide:search-x" class="size-10 text-base-content/40" aria-hidden="true" />
          <p class="text-base-content">Aucun produit ne correspond à vos filtres</p>
          <button type="button" class="btn btn-outline btn-primary rounded-full" @click="reinitialiser">
            <Icon name="lucide:rotate-ccw" class="size-4" />
            Effacer les filtres
          </button>
        </div>
      </div>

      <!-- Pagination -->
      <nav class="mt-8 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
        <button
          type="button"
          class="flex items-center gap-1 text-base-content/60 disabled:opacity-40"
          :disabled="pageCourante === 1"
          @click="pageCourante--"
        >
          <Icon name="lucide:arrow-left" class="size-4" />
          Previous
        </button>

        <template v-for="(page, index) in pagesAffichees" :key="index">
          <span v-if="page === '…'" class="px-1 text-base-content/60">…</span>
          <button
            v-else
            type="button"
            class="grid size-8 place-items-center rounded-md transition"
            :class="page === pageCourante ? 'bg-primary text-primary-content' : 'text-base-content hover:bg-base-300'"
            :aria-current="page === pageCourante ? 'page' : undefined"
            @click="pageCourante = page"
          >
            {{ page }}
          </button>
        </template>

        <button
          type="button"
          class="flex items-center gap-1 text-base-content disabled:opacity-40"
          :disabled="pageCourante === totalPages"
          @click="pageCourante++"
        >
          Next
          <Icon name="lucide:arrow-right" class="size-4" />
        </button>
      </nav>
    </section>
  </div>

  <!-- Bande de réassurance -->
  <AppBandeAtouts class="mx-4 mb-6 rounded-box" />
</template>

<script setup lang="ts">
import type { Label, Origine, Produit } from '~/types/produit'

// '' = "Tout" ; sinon l'idCategorie de la catégorie sélectionnée
const TOUT = ''
const categorieActive = ref(TOUT)
const tri = ref('popularite')

// ───── Disposition de la grille ─────
// Le nombre de cartes par page s'adapte à la largeur : autant de colonnes que possible × LIGNES rangées,
// pour que chaque page remplisse toute la zone des produits.
const LIGNES = 3
const COLONNES_MAX = 7    // 7 colonnes × 3 lignes = 21 cartes par page (moins de colonnes si l'écran est trop étroit)
const LARGEUR_CARTE = 240 // w-60 d'AppProductCard, en px
const HAUTEUR_CARTE = 280 // h-70 d'AppProductCard, en px
const ECART = 16          // gap-4 d'AppCatalogue, en px (écart minimum entre deux cartes)
const MARGE_HAUT = 12     // mt-3 d'AppCatalogue, en px
const HAUTEUR_ZONE = MARGE_HAUT + LIGNES * HAUTEUR_CARTE + (LIGNES - 1) * ECART

const zoneGrille = ref<HTMLElement | null>(null)
const colonnes = ref(COLONNES_MAX) // valeur de départ (rendu serveur), recalculée dès l'affichage
const parPage = computed(() => colonnes.value * LIGNES)

let observateur: ResizeObserver | undefined
onMounted(() => {
  if (!zoneGrille.value) return
  // Recalcule le nombre de colonnes à chaque changement de largeur (fenêtre redimensionnée, etc.)
  observateur = new ResizeObserver(([entree]) => {
    const largeur = entree!.contentRect.width
    const colonnesQuiTiennent = Math.floor((largeur + ECART) / (LARGEUR_CARTE + ECART))
    colonnes.value = Math.min(COLONNES_MAX, Math.max(1, colonnesQuiTiennent))
  })
  observateur.observe(zoneGrille.value)
})
onBeforeUnmount(() => observateur?.disconnect())

const api = useApi()
const produits = ref<Produit[]>([])
const etat = ref<'repos' | 'chargement' | 'erreur'>('repos')
const messageErreur = ref('')
const pageCourante = ref(1)

async function chargerProduits() {
  try {
    etat.value = 'chargement'
    produits.value = await api<Produit[]>('/produit', { method: 'GET' })
    etat.value = 'repos'
  } catch (error) {
    etat.value = 'erreur'
    messageErreur.value = 'Impossible de charger les produits.'
    console.error(error)
  }
}
chargerProduits()

// Catégories depuis la base, précédées du filtre "Tout"
const categories = ref<{ idCategorie: string, nom: string }[]>([{ idCategorie: TOUT, nom: 'Tout' }])

async function chargerCategories() {
  try {
    const liste = await api<{ idCategorie: string, nom: string }[]>('/categorie', { method: 'GET' })
    categories.value = [{ idCategorie: TOUT, nom: 'Tout' }, ...liste]
  } catch (error) {
    messageErreur.value = 'Impossible de charger les catégories.'
    console.error(error)
  }
}
chargerCategories()

// Labels pour la barre de filtres (route publique GET /label)
const labels = ref<Label[]>([])
const chargementLabels = ref(true)
const erreurLabels = ref<string | null>(null)

async function chargerLabels() {
  try {
    labels.value = await api<Label[]>('/label', { method: 'GET' })
  } catch (error) {
    erreurLabels.value = 'Impossible de charger les labels.'
    console.error(error)
  } finally {
    chargementLabels.value = false
  }
}
chargerLabels()

// ───── Filtres ─────
const originesCochees = ref<Origine[]>([])
const producteursCoches = ref<string[]>([]) // idProducteur
const labelsCoches = ref<string[]>([])      // idLabel

// Prix en centimes (entiers) : Number(prixUnitaire) car les Decimal arrivent en string
function prixEnCentimes(produit: Produit) {
  return Math.round(Number(produit.prixUnitaire) * 100)
}

// Bornes des curseurs : prix minimum et maximum réels des produits chargés
const bornesPrix = computed(() => {
  const prix = produits.value.map(prixEnCentimes).filter(Number.isFinite)
  return prix.length ? { min: Math.min(...prix), max: Math.max(...prix) } : { min: 0, max: 0 }
})
const prixMin = ref(0)
const prixMax = ref(0)

// Les curseurs se calent sur les bornes réelles dès que les produits arrivent
watch(bornesPrix, ({ min, max }) => {
  prixMin.value = min
  prixMax.value = max
}, { immediate: true })

// OU à l'intérieur des sections Origine et Producteurs, ET pour les labels, ET entre les sections.
// Une section sans case cochée ne filtre rien.
const produitsFiltres = computed(() =>
  produits.value.filter((p) => {
    if (categorieActive.value !== TOUT && p.idCategorie !== categorieActive.value) return false
    if (originesCochees.value.length && !originesCochees.value.includes(p.origine)) return false
    if (producteursCoches.value.length && !producteursCoches.value.includes(p.producteur?.idProducteur)) return false
    if (labelsCoches.value.length) {
      const idsDuProduit = (p.labels ?? []).map(l => l.idLabel)
      if (!labelsCoches.value.every(id => idsDuProduit.includes(id))) return false
    }
    const prix = prixEnCentimes(p)
    return prix >= prixMin.value && prix <= prixMax.value
  }),
)

const totalPages = computed(() => Math.max(1, Math.ceil(produitsFiltres.value.length / parPage.value)))

// Si la fenêtre s'élargit, il y a moins de pages : on ne reste pas sur une page qui n'existe plus
watch(totalPages, (total) => {
  if (pageCourante.value > total) pageCourante.value = total
})

// Les produits de la page courante (parPage par page)
const produitsPage = computed(() => {
  const debut = (pageCourante.value - 1) * parPage.value
  return produitsFiltres.value.slice(debut, debut + parPage.value)
})

// Pages affichées : première, dernière et voisines de la page courante, "…" pour les trous
const pagesAffichees = computed<(number | '…')[]>(() => {
  const total = totalPages.value
  const visibles = new Set([1, 2, 3, total - 1, total, pageCourante.value - 1, pageCourante.value, pageCourante.value + 1])
  const pages = [...visibles].filter(p => p >= 1 && p <= total).sort((a, b) => a - b)
  const resultat: (number | '…')[] = []
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1]! > 1) resultat.push('…')
    resultat.push(p)
  })
  return resultat
})

// Retour à la page 1 quand les critères changent
watch([originesCochees, producteursCoches, labelsCoches, prixMin, prixMax, categorieActive, tri], () => { pageCourante.value = 1 }, { deep: true })

// Remet tous les filtres à zéro et les curseurs de prix aux bornes réelles
function reinitialiser() {
  originesCochees.value = []
  producteursCoches.value = []
  labelsCoches.value = []
  prixMin.value = bornesPrix.value.min
  prixMax.value = bornesPrix.value.max
  categorieActive.value = TOUT
}

// ───── Animation de la grille ─────
// Une nouvelle clé = Vue remplace la grille → déclenche la sortie puis l'entrée (voir <style>)
const cleGrille = computed(() => `${categorieActive.value}-${tri.value}-${pageCourante.value}`)

// Sens de l'animation : 1 = page suivante (arrive par la droite), -1 = page précédente
const sens = ref(1)
const titre = ref<HTMLElement | null>(null)

watch(pageCourante, (nouvelle, ancienne) => {
  sens.value = nouvelle >= ancienne ? 1 : -1
  // Remonte en douceur en haut de la liste si on l'a dépassée
  if (titre.value && titre.value.getBoundingClientRect().top < 0) {
    titre.value.scrollIntoView({ behavior: animations.value ? 'smooth' : 'auto', block: 'start' })
  }
})
watch(categorieActive, () => { sens.value = 1 }, { flush: 'sync' })

// Numérote les cartes (--i) pour que chacune parte / arrive avec un léger décalage
function numeroterCartes(el: Element) {
  Array.from(el.children).forEach((carte, i) => (carte as HTMLElement).style.setProperty('--i', String(i)))
}

// Respecte le réglage système "réduire les animations"
const animations = ref(true)
onMounted(() => {
  animations.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
})
</script>

<style scoped>
/* ───── Sortie : les cartes se dissolvent (flou + recul) vers le côté opposé ───── */
.grille-leave-active > :deep(*) {
  transition:
    opacity 0.3s ease,
    transform 0.35s cubic-bezier(0.4, 0, 1, 1),
    filter 0.3s ease;
  transition-delay: calc(var(--i, 0) * 25ms);
}
.grille-leave-to > :deep(*) {
  opacity: 0;
  transform: translate3d(calc(var(--sens, 1) * -40px), 0, 0) scale(0.96);
  filter: blur(6px);
}

/* ───── Entrée : chaque carte est dévoilée de bas en haut (effet rideau), en cascade ───── */
.grille-enter-active > :deep(*) {
  transition:
    clip-path 0.8s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.9s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.5s ease;
  transition-delay: calc(var(--i, 0) * 55ms);
}
.grille-enter-from > :deep(*) {
  opacity: 0;
  /* Marges négatives : l'ombre des cartes n'est pas coupée à la fin du dévoilement */
  clip-path: inset(100% -40px -40px -40px);
  transform: translate3d(calc(var(--sens, 1) * 40px), 30px, 0) rotate(calc(var(--sens, 1) * 1.5deg));
}
.grille-enter-to > :deep(*) {
  clip-path: inset(-40px -40px -40px -40px);
}

@media (prefers-reduced-motion: reduce) {
  .grille-enter-active > :deep(*),
  .grille-leave-active > :deep(*) {
    transition: none;
  }
}
</style>
