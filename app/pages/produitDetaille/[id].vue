<template>
  <div class="px-4 py-6 md:px-6">

    <!-- Fil d'Ariane -->
    <nav class="mb-6 text-lg text-base-content" aria-label="Fil d'Ariane">
      <NuxtLink to="/Acceuil" class="hover:underline">Accueil</NuxtLink> /
      <NuxtLink to="/Catalogue" class="hover:underline">Catalogue</NuxtLink> /
      <span>{{ detaillesProduit?.categorie.nom }}</span> /
      <span>{{ detaillesProduit?.nom }}</span>
    </nav>

    <!-- ───── Bloc produit ───── -->
    <section class="grid gap-6 lg:grid-cols-[auto_1fr_280px]">

      <!-- Galerie -->
      <div class="flex gap-3">
        <!-- Miniatures -->
        <div class="flex flex-col gap-3">
          <div class="grid size-20 place-items-center rounded-md border-2 border-primary bg-base-300 text-base-content/40">
            <Icon name="lucide:image" class="size-6" />
          </div>
          <div class="grid size-20 place-items-center rounded-md bg-base-300 text-base-content/40">
            <Icon name="lucide:image" class="size-6" />
          </div>
          <div class="grid size-20 place-items-center rounded-md bg-base-300 text-base-content/40">
            <Icon name="lucide:image" class="size-6" />
          </div>
          <div class="grid size-20 place-items-center rounded-md bg-base-300 text-base-content/40">
            <Icon name="lucide:image" class="size-6" />
          </div>
        </div>

        <!-- Image principale -->
        <div class="grid h-[420px] w-[290px] shrink-0 place-items-center rounded-md bg-base-300 text-base-content/40">
          <Icon name="lucide:image" class="size-16" />
        </div>
      </div>

      <!-- Infos produit -->
      <div>
        <h1 class="font-serif text-3xl font-semibold text-primary">{{ detaillesProduit?.nom }}</h1>

        <!-- Note -->
        <div class="mt-2 flex items-center gap-2 text-sm">
          <div class="flex text-yellow-400">
            <Icon v-for="n in 5" :key="n" name="feather:star" class="size-4 fill-current" />
          </div>
          <span class="text-base-content">4,9 — 46 avis</span>
        </div>

        <!-- Prix -->
        <p class="mt-4 text-3xl font-bold text-primary">
          {{ detaillesProduit?.prixUnitaire }}€
          <span class="text-sm font-normal text-base-content/70">/    {{ detaillesProduit?.contenance }} {{ detaillesProduit?.unite }} ({{ prixParUnite }})</span>
        </p>

        <!-- Caractéristiques : labels du produit, puis origine, puis contenance -->
        <ul v-if="detaillesProduit" class="mt-4 flex flex-wrap gap-6 text-xs text-base-content" aria-label="Caractéristiques du produit">
          <li v-for="label in detaillesProduit.labels" :key="label.idLabel" class="flex items-center gap-2">
            <Icon :name="iconeLabel(label.icone)" class="size-6" aria-hidden="true" />
            <span>{{ label.nom }}</span>
          </li>
          <li class="flex items-center gap-2">
            <Icon name="lucide:map-pin" class="size-6" aria-hidden="true" />
            <span>{{ libelleOrigine(detaillesProduit.origine) }}</span>
          </li>
          <li class="flex items-center gap-2">
            <Icon name="lucide:package" class="size-6" aria-hidden="true" />
            <span>{{ detaillesProduit.contenance }} {{ detaillesProduit.unite }}</span>
          </li>
        </ul>

        <!-- Description -->
        <p class="mt-4 max-w-md text-sm leading-relaxed text-base-content/80">
          {{detaillesProduit?.description }}
        </p>

        <!-- Stock -->
         <p   v-if="enRupture" class="mt-4 flex items-center gap-2 text-sm font-semibold text-base-content">
          <span  class="size-2 rounded-full bg-error"></span >
          En rupture
        </p>

        <p v-else  class="mt-4 flex items-center gap-2 text-sm font-semibold text-base-content">
          <span  class="size-2 rounded-full bg-success"></span >
          En stock
        </p>
        

        <!-- Quantité + panier : le sélecteur affiche la quantité de ce produit déjà dans le panier.
             "!detaillesProduit" : boutons inactifs tant que le produit n'est pas chargé depuis l'API -->
        <div class="mt-3 flex items-center gap-4">
          <div class="flex h-10 items-center rounded-md border border-base-300">
            <button
              type="button"
              class="h-full px-3 text-base-content/60 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Diminuer la quantité"
              :disabled="!detaillesProduit || quantiteDansPanier === 0"
              @click="detaillesProduit && retirerArticle(detaillesProduit)"
            >-</button>
            <span class="w-10 text-center text-sm" aria-live="polite">{{ quantiteDansPanier }}</span>
            <button
              type="button"
              class="h-full px-3 text-base-content/60 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Augmenter la quantité"
              :disabled="!detaillesProduit || enRupture || quantiteDansPanier >= detaillesProduit.stock"
              @click="detaillesProduit && ajouterArticle(detaillesProduit)"
            >+</button>
          </div>

          <!-- Poubelle : retire entièrement ce produit du panier -->
          <button
            type="button"
            class="grid size-10 place-items-center rounded-md border border-base-300 text-base-content/60 transition hover:border-error hover:text-error disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-base-300 disabled:hover:text-base-content/60"
            aria-label="Supprimer ce produit du panier"
            title="Supprimer du panier"
            :disabled="!detaillesProduit || quantiteDansPanier === 0"
            @click="detaillesProduit && supprimerArticle(detaillesProduit)"
          >
            <Icon name="lucide:trash-2" class="size-5" />
          </button>
          <AppButton v-if="enRupture" :is-diabled=true   text="Ajouter au panier" color="green" class="!mt-0 !h-10 !min-h-10 !px-6 !text-sm"></AppButton>
          <AppButton v-else :is-diabled=false  text="Ajouter au panier" @click="detaillesProduit && ajouterArticle(detaillesProduit)" color="green" class="!mt-0 !h-10 !min-h-10 !px-6 !text-sm"></AppButton>
        </div>

        <!-- Réassurance -->
        <ul class="mt-5 space-y-2 text-xs text-base-content">
          <li class="flex items-center gap-2">
            <Icon name="lucide:shield-check" class="size-4" /> Paiement 100% sécurisé
          </li>
          <li class="flex items-center gap-2">
            <Icon name="lucide:truck" class="size-4" /> Livraison offerte dès 50€ d'achat
          </li>
          <li class="flex items-center gap-2">
            <Icon name="lucide:clock" class="size-4" /> Satisfait où remboursé sous 14 jours
          </li>
        </ul>
      </div>

      <!-- Le mot du producteur -->
      <aside class="h-fit rounded-box bg-[#E3F4D5] p-4">
        <div class="grid size-16 place-items-center rounded-full bg-base-300 text-base-content/40">
          <Icon name="lucide:user" class="size-8" />
        </div>
        <h2 class="mt-3 text-sm font-bold text-primary">Le mot du producteur</h2>
        <p class="mt-2 text-xs leading-relaxed text-base-content">
          Notre huile d'olive est issue d'olives récoltées à maturité
        </p>
        <p class="mt-3 text-xs text-base-content">- Jean Producteur Local</p>
        <NuxtLink to="/Catalogue" class="mt-4 flex items-center gap-1 text-xs font-semibold text-primary">
          Découvrir notre histoire
          <Icon name="lucide:arrow-right" class="size-3" />
        </NuxtLink>
      </aside>
    </section>

    <!-- ───── Avis clients + Vous aimerez aussi ───── -->
    <section class="mt-10 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">

      <!-- Avis clients -->
      <div>
        <div class="flex items-center justify-between">
          <h2 class="font-serif text-lg font-semibold text-primary">Avis clients</h2>
          <button type="button" class="rounded-full border border-primary px-3 py-0.5 text-[10px] font-semibold text-primary">
            Voir tous les avis
          </button>
        </div>

        <article class="mt-3 rounded-md border border-base-300 p-3">
          <p class="text-sm font-bold text-base-content">Marie L.</p>
          <p class="flex items-center gap-2 text-[10px] text-base-content/70">
            <span class="flex text-yellow-400">
              <Icon v-for="n in 5" :key="n" name="feather:star" class="size-3 fill-current" />
            </span>
            12/04/2026
          </p>
          <p class="mt-2 text-xs text-base-content">une huile d'exception Goût fruité et éuilibré, on sent la qualité</p>
        </article>

        <article class="mt-3 rounded-md border border-base-300 p-3">
          <p class="text-sm font-bold text-base-content">Thommas D.</p>
          <p class="flex items-center gap-2 text-[10px] text-base-content/70">
            <span class="flex text-yellow-400">
              <Icon v-for="n in 5" :key="n" name="feather:star" class="size-3 fill-current" />
            </span>
            12/04/2026
          </p>
          <p class="mt-2 text-xs text-base-content">une huile d'exception Goût fruité et éuilibré, on sent la qualité</p>
        </article>

        <article class="mt-3 rounded-md border border-base-300 p-3">
          <p class="text-sm font-bold text-base-content">Sophie M.</p>
          <p class="flex items-center gap-2 text-[10px] text-base-content/70">
            <span class="flex text-yellow-400">
              <Icon v-for="n in 5" :key="n" name="feather:star" class="size-3 fill-current" />
            </span>
            12/04/2026
          </p>
          <p class="mt-2 text-xs text-base-content">une huile d'exception Goût fruité et éuilibré, on sent la qualité</p>
        </article>
      </div>

      <!-- Vous aimerez aussi : min-w-0 empêche les cartes d'élargir la colonne (et toute la page) -->
      <div class="min-w-0">
        <div class="flex items-center justify-between">
          <h2 class="font-serif text-lg font-semibold text-primary">Vous aimerez aussi</h2>
          <div class="flex items-center gap-4">
            <!-- Compteur 01 / 06 -->
            <span v-if="nbEtapes > 1" class="font-serif text-sm tabular-nums text-base-content/50">
              <span class="text-primary">{{ String(etapeCourante).padStart(2, '0') }}</span>
              / {{ String(nbEtapes).padStart(2, '0') }}
            </span>

            <div class="flex gap-2">
              <button
                type="button"
                aria-label="Produits précédents"
                :disabled="!peutReculer"
                class="fleche group"
                @click="defiler(-1)"
              >
                <Icon name="lucide:arrow-left" class="size-4 transition-transform duration-500 group-hover:-translate-x-0.5" />
              </button>
              <button
                type="button"
                aria-label="Produits suivants"
                :disabled="!peutAvancer"
                class="fleche group"
                @click="defiler(1)"
              >
                <Icon name="lucide:arrow-right" class="size-4 transition-transform duration-500 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Fenêtre du carrousel : seules les cartes visibles apparaissent -->
        <div
          ref="defilement"
          class="carrousel overflow-hidden px-1 pb-6"
          :class="{ bouge: enMouvement }"
          :style="[masque, { '--inclinaison': `${inclinaison}deg`, '--premier': premierVisible }]"
        >
          <AppCatalogue
            :produits="produitsSimilaires"
            class="piste flex-nowrap! *:shrink-0"
            :style="{ transform: `translate3d(${-decalage}px, 0, 0)` }"
          ></AppCatalogue>
        </div>

        <!-- Barre de progression -->
        <div v-if="nbEtapes > 1" class="relative mx-1 h-0.5 overflow-hidden rounded-full bg-base-300" aria-hidden="true">
          <div
            class="barre absolute inset-y-0 rounded-full bg-primary"
            :style="{ width: `${largeurVisible}%`, left: `${progression * (100 - largeurVisible)}%` }"
          ></div>
        </div>
      </div>
    </section>

    <!-- ───── Bandeau producteurs ───── -->
    <section class="relative mt-10 flex min-h-56 items-center overflow-hidden rounded-box bg-base-300">
      <div class="absolute inset-0 grid place-items-center text-base-content/20">
        <Icon name="lucide:image" class="size-24" />
      </div>
      <div class="relative z-10 max-w-md bg-base-100/80 p-8">
        <p class="text-[10px] font-semibold uppercase tracking-wide text-base-content/70">Nos producteurs</p>
        <h2 class="mt-2 font-serif text-2xl font-bold text-primary">
          Des femmes et des hommes passionnés par leur territoire.
        </h2>
        <p class="mt-3 text-xs text-base-content">
          Ils cultivent, élèvent, récoltent et transforment avec passion
          pour vous offrir des produits authentiques, sains et de qualité.
        </p>
        <AppButton :is-diabled=false text="Découvrir nos producteurs" color="green" class="!mt-4 !h-8 !min-h-8 !px-4 !text-xs"></AppButton>
      </div>
    </section>

  </div>
</template>

<script setup lang="ts">
import type { Produit } from '~/types/produit'
import { libelleOrigine } from '~/utils/origine'
const route = useRoute()

// Clé d'icône d'un label (champ "icone" en base) → icône lucide du projet
const ICONES_LABEL: Record<string, string> = {
  bio: 'lucide:sprout',
  feuille: 'lucide:leaf',
  goutte: 'lucide:droplet',
  marmite: 'lucide:cooking-pot',
  montagne: 'lucide:mountain',
  fleur: 'lucide:flower-2',
}
const ICONE_LABEL_DEFAUT = 'lucide:badge-check'

// null ou clé inconnue → icône par défaut
function iconeLabel(cle: string | null): string {
  return (cle && ICONES_LABEL[cle]) || ICONE_LABEL_DEFAUT
}
// computed : l'id change quand on clique sur un produit "Vous aimerez aussi"
// (même page, autre paramètre → le composant n'est pas recréé)
const id = computed(() => route.params.id as string)

const detaillesProduit= ref<Produit>()
const api = useApi()
const { ajouterArticle, retirerArticle, supprimerArticle, articles } = usePanier()

// Quantité de ce produit déjà dans le panier (0 s'il n'y est pas).
// Le panier vient du localStorage, inconnu du serveur : on attend que la page soit montée
// pour l'afficher, sinon le "disabled" calculé par le serveur (panier vide) resterait
// sur les boutons après l'hydratation.
const estMonte = ref(false)
onMounted(() => { estMonte.value = true })
const quantiteDansPanier = computed(() => {
  if (!estMonte.value) return 0
  return articles.value.find(ligne => ligne.produit.idProduit === id.value)?.quantite ?? 0
})

// ───── Produits similaires (même appel API que la page Catalogue) ─────
const NB_SIMILAIRES = 12
const produits = ref<Produit[]>([])

async function chargerProduits() {
  try {
    produits.value = await api<Produit[]>('/produit', { method: 'GET' })
  } catch (error) {
    console.error(error)
  }
}
chargerProduits()

// Même catégorie d'abord, complétée par d'autres produits ; le produit affiché est exclu
const produitsSimilaires = computed(() => {
  const autres = produits.value.filter(p => p.idProduit !== id.value)
  const memeCategorie = autres.filter(p => p.idCategorie === detaillesProduit.value?.idCategorie)
  const reste = autres.filter(p => p.idCategorie !== detaillesProduit.value?.idCategorie)
  return [...memeCategorie, ...reste].slice(0, NB_SIMILAIRES)
})

// ───── Carrousel "Vous aimerez aussi" ─────
// La piste (racine d'AppCatalogue) est déplacée avec translate3d : le CSS (<style> en bas)
// gère la glissade, l'inclinaison des cartes et leur retour en cascade.
const defilement = ref<HTMLElement | null>(null)
const CARTES_PAR_CLIC = 2
const ECART = 16 // gap-4 d'AppCatalogue, en px

const decalage = ref(0)        // px parcourus vers la droite
const decalageMax = ref(0)     // px de cartes cachées à droite au départ
const largeurCarte = ref(1)    // carte + écart, en px
const largeurVisible = ref(100) // % de la piste visible → longueur de la barre
const enMouvement = ref(false)
const inclinaison = ref(0)
let minuterie: ReturnType<typeof setTimeout> | undefined

const peutReculer = computed(() => decalage.value > 0)
const peutAvancer = computed(() => decalage.value < decalageMax.value - 1)
const progression = computed(() => (decalageMax.value ? decalage.value / decalageMax.value : 0))
const pas = computed(() => largeurCarte.value * CARTES_PAR_CLIC)
const nbEtapes = computed(() => 1 + Math.ceil(decalageMax.value / pas.value))
const etapeCourante = computed(() =>
  peutAvancer.value ? Math.round(decalage.value / pas.value) + 1 : nbEtapes.value,
)
// Index de la 1re carte visible : sert de point de départ à la cascade
const premierVisible = computed(() => Math.floor(decalage.value / largeurCarte.value))

// Fondu sur les bords où il reste des cartes cachées
const masque = computed(() => {
  const gauche = peutReculer.value ? '56px' : '0px'
  const droite = peutAvancer.value ? 'calc(100% - 56px)' : '100%'
  const degrade = `linear-gradient(to right, transparent, #000 ${gauche}, #000 ${droite}, transparent)`
  return { maskImage: degrade, WebkitMaskImage: degrade }
})

function piste() {
  return defilement.value?.firstElementChild as HTMLElement | undefined
}

// Mesure la piste et numérote les cartes (--i) pour la cascade
function mesurer() {
  const p = piste()
  if (!p) return
  const cartes = Array.from(p.children) as HTMLElement[]
  cartes.forEach((carte, i) => carte.style.setProperty('--i', String(i)))
  if (cartes[0]) largeurCarte.value = cartes[0].offsetWidth + ECART
  decalageMax.value = Math.max(0, p.scrollWidth - p.clientWidth)
  largeurVisible.value = p.scrollWidth ? (p.clientWidth / p.scrollWidth) * 100 : 100
  decalage.value = Math.min(decalage.value, decalageMax.value)
}

function defiler(sens: 1 | -1) {
  decalage.value = Math.min(decalageMax.value, Math.max(0, decalage.value + sens * pas.value))

  // Les cartes penchent contre le mouvement (effet d'inertie), puis se redressent avec rebond
  inclinaison.value = sens * -4
  enMouvement.value = true
  clearTimeout(minuterie)
  minuterie = setTimeout(() => { enMouvement.value = false }, 380)
}

// Les cartes arrivent après l'appel API → on remesure quand la liste change
watch(produitsSimilaires, () => nextTick(mesurer))
// Nouveau produit affiché → le carrousel repart du début
watch(id, () => { decalage.value = 0 })
onMounted(() => {
  mesurer()
  window.addEventListener('resize', mesurer)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', mesurer)
  clearTimeout(minuterie)
})
const etat = ref<'repos' | 'chargement' | 'erreur'>('repos')
const messageErreur= ref('')
async function getDetailsProduct(){
    try {
        etat.value='chargement'
        detaillesProduit.value= await api<Produit>(`/produit/${id.value}`, {method: 'GET'})
        etat.value='repos'
        console.log(detaillesProduit.value)
        
    } catch (error) {
        etat.value='erreur'
        messageErreur.value='Impossible de charger le produit'
        console.error(error)
        
    }
}
 // Recharge le produit à chaque changement d'id (appel initial inclus)
 watch(id, getDetailsProduct, { immediate: true })

 
 const enRupture = computed(() => (detaillesProduit.value?.stock ?? 0) <= 0)

//  
const prixParUnite = computed(() => {
  const p = detaillesProduit.value
  if (!p) return ''

  // Prisma renvoie les Decimal en string → conversion en nombre
  const prix = Number(p.prixUnitaire)
  const contenance = Number(p.contenance)
  if (contenance <= 0) return ''

  const conversions = {
    CL: { quantite: contenance / 100, libelle: 'L' },
    L: { quantite: contenance, libelle: 'L' },
    G: { quantite: contenance / 1000, libelle: 'kg' },
    KG: { quantite: contenance, libelle: 'kg' },
    PIECE: { quantite: contenance, libelle: 'pièce' },
  }

  const { quantite, libelle } = conversions[p.unite]
  const resultat = (prix / quantite).toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  })

  return `${resultat}/${libelle}`
})
</script>

<style scoped>
/* ───── Carrousel "Vous aimerez aussi" ───── */

/* Glissade de la piste : départ et arrivée très doux, accélération au milieu */
.carrousel :deep(.piste) {
  transition: transform 1.1s cubic-bezier(0.83, 0, 0.17, 1);
  will-change: transform;
}

/* Retour des cartes : rebond léger, en cascade à partir de la 1re carte visible */
.carrousel :deep(.piste > *) {
  transition: transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.6s ease;
  transition-delay: calc(max(0, var(--i, 0) - var(--premier, 0)) * 60ms);
}

/* Pendant le départ : les cartes penchent contre le mouvement et reculent un peu */
.carrousel.bouge :deep(.piste > *) {
  transform: skewX(var(--inclinaison)) scale(0.94);
  filter: saturate(0.7);
  transition-duration: 0.38s;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: 0ms;
}

/* Barre de progression : même courbe que la piste pour rester synchronisée */
.barre {
  transition: left 1.1s cubic-bezier(0.83, 0, 0.17, 1), width 0.4s ease;
}

/* Flèches */
.fleche {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 9999px;
  border: 1px solid color-mix(in oklab, var(--color-primary) 30%, transparent);
  color: var(--color-primary);
  transition: all 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.fleche:hover:not(:disabled) {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-content);
  box-shadow: 0 10px 25px -10px color-mix(in oklab, var(--color-primary) 70%, transparent);
  transform: translateY(-2px);
}
.fleche:active:not(:disabled) {
  transform: scale(0.9);
  transition-duration: 0.12s;
}
.fleche:disabled {
  opacity: 0.25;
  cursor: not-allowed;
}

/* Accessibilité : pas d'animation si l'utilisateur l'a désactivée dans son système */
@media (prefers-reduced-motion: reduce) {
  .carrousel :deep(.piste),
  .carrousel :deep(.piste > *),
  .barre,
  .fleche {
    transition: none;
  }
}
</style>
