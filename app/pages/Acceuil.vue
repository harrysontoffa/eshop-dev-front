<template>
  <div>
    <!-- ───── 1. HERO ───── -->
    <section class="relative isolate flex min-h-[560px] flex-col justify-between overflow-hidden lg:min-h-[600px]">
      <img
        :src="images.hero"
        alt="Un producteur marche entre les rangs de son champ"
        class="absolute inset-0 -z-10 h-full w-full object-cover object-[60%_30%]"
        fetchpriority="high"
      />
      <!-- Dégradé sombre à gauche pour la lisibilité du texte -->
      <div class="absolute inset-0 -z-10 bg-linear-to-r from-black/75 via-black/35 to-transparent" aria-hidden="true" />

      <div class="max-w-xl px-6 pt-12 text-white lg:px-12 lg:pt-16">
        <h1 class="text-4xl leading-tight font-bold lg:text-5xl">
          Le goût du sud-ouest,<br />livré chez vous.
        </h1>
        <p class="mt-5 max-w-md text-sm leading-relaxed text-white/90 lg:text-base">
          Une sélection d'épicerie fine sourcée chez plus de 40 producteurs d'Occitanie.
          Du Gers aux Pyrénées, chaque produit a une histoire.
        </p>
        <NuxtLink to="/Catalogue" class="btn btn-primary btn-sm mt-6 rounded-sm px-6 font-normal">
          Découvrir le catalogue
        </NuxtLink>
      </div>

      <!-- Bandeau des engagements, posé en bas de l'image -->
      <ul class="mx-4 mt-10 mb-6 grid grid-cols-2 gap-y-4 rounded-sm bg-black/45 px-4 py-4 text-white backdrop-blur-sm lg:mx-auto lg:w-full lg:max-w-5xl lg:grid-cols-4 lg:gap-y-0">
        <li
          v-for="(engagement, index) in engagements"
          :key="engagement.titre"
          class="flex items-center gap-3 px-4"
          :class="index > 0 ? 'lg:border-l lg:border-white/30' : ''"
        >
          <Icon :name="engagement.icone" class="size-6 shrink-0 text-secondary" aria-hidden="true" />
          <p class="text-xs leading-snug text-white/70">
            <span class="block" :class="engagement.important ? 'font-bold text-white' : ''">{{ engagement.titre }}</span>
            {{ engagement.texte }}
          </p>
        </li>
      </ul>
    </section>

    <!-- ───── 2. RÉASSURANCE ───── -->
    <AppBandeAtouts />

    <!-- ───── 3. NOS PRODUITS PHARES ───── -->
    <section class="py-8 pl-4 lg:pl-8" aria-labelledby="titre-produits">
      <div class="flex items-center justify-between gap-4 pr-4 lg:pr-8">
        <div class="flex items-center gap-4">
          <h2 id="titre-produits" class="text-3xl font-bold text-primary">Nos produits phares</h2>
          <span class="h-px w-16 bg-secondary" aria-hidden="true" />
        </div>
        <NuxtLink to="/Catalogue" class="text-sm font-semibold text-secondary hover:underline">
          Tout le catalogue
        </NuxtLink>
      </div>

      <p v-if="status === 'error'" class="mt-6 text-error">Impossible de charger les produits pour le moment.</p>

      <!-- Rangée défilante : la dernière carte est coupée pour inviter à faire défiler -->
      <div v-else class="mt-5 flex snap-x gap-5 overflow-x-auto pr-4 pb-10 pl-1 lg:pr-8">
        <template v-if="status === 'pending' || status === 'idle'">
          <div v-for="n in 5" :key="n" class="skeleton h-70 w-60 shrink-0 rounded-sm" />
        </template>
        <template v-else>
        <AppProductCard
          v-for="produit in produitsPhares"
          :key="produit.idProduit"
          class="shrink-0 snap-start"
          :id-produit="produit.idProduit"
          :nom="produit.nom"
          :description="produit.description"
          :prix-unitaire="produit.prixUnitaire"
          :stock="produit.stock"
          :photo-url="produit.photoUrl"
          :contenance="produit.contenance"
          :unite="produit.unite"
          :ingredients="produit.ingredients"
          :allergenes="produit.allergenes"
          :conservation="produit.conservation"
          :created-at="produit.createdAt"
          :updated-at="produit.updatedAt"
          :id-categorie="produit.idCategorie"
          :categorie="produit.categorie"
          :producteur="produit.producteur"
          :origine="libelleOrigine(produit.origine)"
        />
        </template>
      </div>
    </section>

    <!-- ───── 4. NOS PRODUCTEURS ───── -->
    <section class="relative isolate overflow-hidden border-b-2 border-secondary" aria-labelledby="titre-producteurs">
      <img
        :src="images.producteurs"
        alt="Une productrice traverse ses cultures au pied des montagnes"
        class="absolute inset-0 -z-10 h-full w-full object-cover object-[center_46%]"
        loading="lazy"
      />
      <div class="absolute inset-0 -z-10 bg-linear-to-r from-black/80 via-black/45 to-transparent" aria-hidden="true" />

      <div class="max-w-xl px-6 py-16 text-white lg:px-12 lg:py-20">
        <p class="flex items-center gap-3 text-[11px] tracking-widest uppercase">
          <span class="h-px w-8 bg-secondary" aria-hidden="true" />
          Nos producteurs
        </p>
        <h2 id="titre-producteurs" class="mt-3 text-3xl font-bold text-secondary lg:text-4xl">
          Nos producteurs, notre fierté
        </h2>
        <p class="mt-4 max-w-md text-sm leading-relaxed text-white/90">
          Des femmes et des hommes passionnés, engagés pour une agriculture locale, durable et authentique.
          Pour vous, que chaque produit raconte l'histoire de la terre qui l'a vu naître.
        </p>
        <NuxtLink to="/producteurs" class="btn btn-primary btn-sm mt-6 rounded-sm px-5 font-normal">
          Découvrir nos producteurs
          <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
        </NuxtLink>
      </div>
    </section>

    <!-- ───── 5. UNE HISTOIRE (carrousel de témoignages) ───── -->
    <section class="relative isolate overflow-hidden bg-[#1c1813]" aria-labelledby="titre-histoire" aria-roledescription="carrousel">
      <!-- Photo à droite, fondue dans le fond sombre -->
      <div class="absolute inset-y-0 right-0 -z-10 w-full lg:w-3/5" aria-hidden="true">
        <Transition name="fondu">
          <img
            :key="temoignage.image"
            :src="temoignage.image"
            alt=""
            class="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        </Transition>
        <div class="absolute inset-0 bg-linear-to-r from-[#1c1813] via-[#1c1813]/60 to-transparent" />
      </div>

      <div class="max-w-xl px-6 py-14 text-white lg:px-12 lg:py-16">
        <p class="text-[11px] font-semibold tracking-widest text-secondary uppercase">Derrière chaque produit.</p>
        <h2 id="titre-histoire" class="mt-1 text-3xl font-bold">Une histoire</h2>

        <div class="mt-8 flex min-h-36 gap-5" aria-live="polite">
          <span class="font-serif text-7xl leading-none font-bold" aria-hidden="true">&ldquo;</span>
          <Transition name="fondu" mode="out-in">
            <figure :key="indexTemoignage">
              <blockquote class="font-serif text-2xl leading-snug font-semibold italic lg:text-3xl">
                {{ temoignage.citation }}
              </blockquote>
              <figcaption class="mt-4 font-serif text-lg font-semibold">
                <span class="text-secondary">{{ temoignage.auteur }}.</span>
                {{ temoignage.produit }}
              </figcaption>
            </figure>
          </Transition>
        </div>

        <div class="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6">
          <NuxtLink to="/a-propos" class="btn btn-primary btn-sm rounded-sm px-5 font-normal">
            Découvrir notre histoire
            <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
          </NuxtLink>

          <div class="flex items-center gap-6">
            <button
              type="button"
              class="grid size-9 place-items-center rounded-full border border-white/80 transition hover:bg-white hover:text-[#1c1813]"
              aria-label="Témoignage précédent"
              @click="changerTemoignage(-1)"
            >
              <Icon name="lucide:chevron-left" class="size-4" aria-hidden="true" />
            </button>
            <p class="font-serif text-xl font-bold tabular-nums">
              {{ deuxChiffres(indexTemoignage + 1) }}<span class="font-normal text-white/60">/{{ deuxChiffres(temoignages.length) }}</span>
            </p>
            <button
              type="button"
              class="grid size-9 place-items-center rounded-full border border-white/80 transition hover:bg-white hover:text-[#1c1813]"
              aria-label="Témoignage suivant"
              @click="changerTemoignage(1)"
            >
              <Icon name="lucide:chevron-right" class="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ───── 6. LES CARNETS D'OCCITANIE ───── -->
    <section class="px-4 py-10 lg:px-8" aria-labelledby="titre-carnets">
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <h2 id="titre-carnets" class="text-3xl font-bold text-primary">Les carnets d'Occitanie</h2>
          <span class="h-px w-16 bg-secondary" aria-hidden="true" />
        </div>
        <NuxtLink to="/Catalogue" class="text-sm font-semibold text-secondary hover:underline">
          Tout le catalogue
        </NuxtLink>
      </div>

      <div class="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-14">
        <article
          v-for="carnet in carnets"
          :key="carnet.titre"
          class="flex overflow-hidden rounded-sm bg-white shadow-[0_12px_24px_-6px_rgba(0,0,0,0.35)]"
        >
          <img :src="carnet.image" :alt="carnet.alt" class="h-32 w-2/5 shrink-0 object-cover" loading="lazy" />
          <div class="flex flex-1 flex-col justify-between p-4">
            <h3 class="font-sans text-sm leading-snug text-base-content">{{ carnet.titre }}</h3>
            <NuxtLink :to="carnet.lien" class="flex items-center justify-between text-xs text-base-content hover:text-primary">
              Lire l'article
              <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { Produit } from '~/types/produit'

// Photos : remplacer un import ici suffit pour changer l'image d'une section
import photoProducteurChamp from '~/assets/images/pexels-cristian-rojas-10041315.jpg'
import photoChampMontagne from '~/assets/images/pexels-tieugiang007-35671497.jpg'
import photoMiel from '~/assets/images/miel-pyrenees.jpg'

useSeoMeta({
  title: "Les Saveurs d'Occitanie — Épicerie fine du sud-ouest",
  description: "Une sélection d'épicerie fine sourcée chez plus de 40 producteurs d'Occitanie, du Gers aux Pyrénées, livrée partout en France.",
})

const images = {
  hero: photoProducteurChamp,
  producteurs: photoChampMontagne,
}

// ───── Bandeau du hero ─────
const engagements = [
  { icone: 'lucide:droplet', titre: 'Première pression', texte: 'à froid' },
  { icone: 'lucide:award', titre: 'Origine garantie', texte: 'Des produits sélectionnés' },
  { icone: 'lucide:package', titre: 'Livraison France entière', texte: 'Préparée avec soin' },
  { icone: 'lucide:star', titre: '4,9/5', texte: 'Avis de nos clients', important: true },
]

// ───── Produits phares (depuis l'API) ─────
const NB_PRODUITS_PHARES = 8
const api = useApi()
const { data: produits, status } = useLazyAsyncData('produits-phares', () => api<Produit[]>('/produit', { method: 'GET' }))
const produitsPhares = computed(() => (produits.value ?? []).slice(0, NB_PRODUITS_PHARES))

// ───── Carrousel "Une histoire" ─────
const temoignages = [
  { citation: 'Nous voulons que chaque pot raconte un peu de la terre qui l\'a vu naître.', auteur: 'Marie', produit: 'Miel des Pyrénées', image: photoChampMontagne },
  { citation: 'Nos oliviers ont vu passer trois générations, et chaque récolte se fait encore à la main.', auteur: 'Antoine', produit: 'Huile d\'olive extra vierge', image: photoProducteurChamp },
  { citation: 'Le temps est notre premier ingrédient : un bon saucisson ne se presse pas.', auteur: 'Jean', produit: 'Saucisson sec d\'Aveyron', image: photoChampMontagne },
  // ↑ Remplacer ces images par les portraits des producteurs quand ils seront dans assets/images
  { citation: 'Des olives, du soleil et rien d\'autre. C\'est tout le secret de notre tapenade.', auteur: 'Lucie', produit: 'Tapenade d\'olives noires', image: photoProducteurChamp },
  { citation: 'Nos canards grandissent en plein air, au rythme des saisons du Gers.', auteur: 'Pierre', produit: 'Confit de canard du Gers', image: photoChampMontagne },
]

const indexTemoignage = ref(0)
const temoignage = computed(() => temoignages[indexTemoignage.value]!)

// sens = 1 (suivant) ou -1 (précédent) ; le modulo fait boucler le carrousel
function changerTemoignage(sens: 1 | -1) {
  indexTemoignage.value = (indexTemoignage.value + sens + temoignages.length) % temoignages.length
}

const deuxChiffres = (n: number) => String(n).padStart(2, '0')

// ───── Carnets d'Occitanie ─────
const carnets = [
  { titre: '5 produits à découvrir cet été', lien: '/carnets/produits-ete', image: photoChampMontagne, alt: 'Champ en été au pied des montagnes' },
  { titre: 'Confiture de figue maison', lien: '/carnets/confiture-figue', image: photoMiel, alt: 'Pot de miel des Pyrénées' },
  { titre: 'Que faire avec votre foie gras ?', lien: '/carnets/foie-gras', image: photoProducteurChamp, alt: 'Producteur dans son champ' },
]
</script>

<style scoped>
.fondu-enter-active,
.fondu-leave-active {
  transition: opacity 0.5s ease;
}
.fondu-enter-from,
.fondu-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .fondu-enter-active,
  .fondu-leave-active {
    transition: none;
  }
}
</style>
