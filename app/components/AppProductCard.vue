<template>
  <!-- Conteneur "relative" : sert de repère au bouton favori, placé hors du lien -->
  <div class="relative w-60">
  <NuxtLink :to="`/produitDetaille/${props.idProduit}`">
  <article class="flex w-60 h-70 flex-col overflow-hidden rounded-sm bg-white  shadow-[0_20px_30px_-5px_rgba(0,0,0,12)]">

    <!-- Zone image : "relative" sert de repère aux éléments posés par-dessus -->
    <div class="relative h-32 w-full shrink-0">
      <img
        :src="imageUrl"
        :alt="props.nom"
        class="h-full w-full object-cover"
      />

      <!-- Ruban "Circuit court" en haut à gauche -->
      <div
        class="absolute left-0 top-0 flex w-10 flex-col items-center gap-0.5 bg-primary px-0.5 pb-3 pt-1.5 text-primary-content [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]"
      >
        <Icon name="lucide:tractor" class="size-4" />
        <span class="text-center text-[6px] font-semibold uppercase leading-tight tracking-wide">
          Circuit court
        </span>
      </div>

      <!-- Pastille de la région en bas à droite -->
      <div
        class="absolute bottom-2 right-2 flex size-14 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-full bg-base-100/95 px-1 text-base-content"
      >
        <Icon name="lucide:mountain-snow" class="size-5" />
        <span class="w-full truncate text-center text-[7px] font-semibold uppercase leading-none tracking-wide">{{ props.description }}</span>
      </div>
    </div>

    <!-- Corps de la carte -->
    <div class="flex min-h-0 w-full flex-1 flex-col justify-between px-3 py-2">

      <!-- Étiquette de la région -->
      <AppBadgeLocalite color="orange" :text=props.origine class="!gap-1 !px-2 !py-0 !text-[10px] !leading-4" ></AppBadgeLocalite>

      <!-- Nom du produit -->
      <h3 class="w-full truncate text-sm leading-4 font-semibold text-primary/60"> {{ props.nom }}</h3>

      <!-- Note et nombre d'avis -->
      <div class="flex w-full items-center gap-1">
        <div class="flex text-yellow-400" aria-label="Note : 5 sur 5">
          <Icon v-for="n in 5" :key="n" name="feather:star" class="size-3 fill-current" />
        </div>
        <span class="text-[10px] leading-3 text-base-content">(38 avis)</span>
      </div>

      <!-- Prix -->
      <div class="w-full" >
        <p class="w-full truncate text-base leading-5 font-bold text-primary">{{prixFormate}}</p>
        <p class="w-full truncate text-[10px] leading-3 text-base-content/70">{{ props.contenance }}€/{{ props.unite }}</p>
        <p></p>
      </div>

      <!-- Bouton d'ajout au panier -->
      <!-- .prevent.stop : la carte est dans un NuxtLink, sans ça le clic ouvrirait la page du produit -->
      <AppButton  :is-diabled="props.stock <= 0" text="Ajouter au panier" @click.prevent.stop="ajouterAuPanier" color="green" class="!mt-0 !h-7 !min-h-7 !w-full !gap-1 !px-2 !text-xs"></AppButton>
      <AppButton  :is-diabled="props.stock <= 0" text="reduire au panier" @click.prevent.stop="reduireDuPanier" color="green" class="!mt-0 !h-7 !min-h-7 !w-full !gap-1 !px-2 !text-xs"></AppButton>
      <AppButton  :is-diabled="props.stock <= 0" text="supprimer du panier" @click.prevent.stop="supprimerDuPanier" color="green" class="!mt-0 !h-7 !min-h-7 !w-full !gap-1 !px-2 !text-xs"></AppButton>

      <hr class="border-base-300" />
    </div>

  </article>
  </NuxtLink>

  <!-- Bouton favori en haut à droite : hors du NuxtLink, un clic ne mène plus à la page du produit -->
  <button
    type="button"
    :aria-label="isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    class="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-base-100/80 transition"
    @click="basculer(props.idProduit)"
  >
    <Icon
      :name="isFavorite ? 'mdi:heart' : 'mdi:heart-outline'"
      class="size-4"
      :class="isFavorite ? 'text-error' : 'text-base-content/40'"
    />
  </button>
  </div>
</template>

<script setup lang="ts">
import AppBadgeLocalite from './AppBadgeLocalite.vue'
import { usePanier } from '~/composables/usePanier'
import type { Produit as ProduitPanier } from '~/types/produit'
const { ajouterArticle,retirerArticle,supprimerArticle } = usePanier()
const { favoris } = useFavoris() 

// ───── PROPS ─────
export interface Produit {
  idProduit: string
  nom: string
  description: string
  prixUnitaire: string
  stock: number
  photoUrl: string
  contenance: string        // Decimal retourné en string par Prisma
  unite: 'CL' | 'L' | 'G' | 'KG' | 'PIECE'
  ingredients: string
  allergenes: string
  conservation: string | null   // optionnel en base → null si absent
  createdAt: string
  updatedAt: string
  idCategorie: string
  origine: string 
  categorie: {
    idCategorie: string
    nom: string
  }
  producteur: { nom: string; specialite: string }
}

const props = defineProps<Produit>()

// ───── IMAGE & PRIX ─────
const config = useRuntimeConfig()

// On construit l'URL complète de l'image en combinant l'URL de l'API et le chemin stocké en base
const imageUrl = computed(() => `${config.public.apiBase}${props.photoUrl}`)

// Prisma renvoie les Decimal en string → on convertit en nombre pour pouvoir formater
const prixFormate = computed(() =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Number(props.prixUnitaire))
)

// ───── FAVORIS (localStorage) ─────

const { estFavori, basculer, } = useFavoris()
const isFavorite = computed(() => estFavori(props.idProduit))

// ───── PANIER ─────
// On copie les props ({ ...props }) pour stocker un objet simple dans le panier.
// Le "as" est nécessaire car l'interface Produit de la carte est un peu plus large
// que celle de types/produit.ts (origine en string, pas de labels).
function ajouterAuPanier() {
  ajouterArticle({ ...props } as ProduitPanier)
}
function reduireDuPanier() {
  retirerArticle({ ...props } as ProduitPanier)
}
function supprimerDuPanier() {
  supprimerArticle({ ...props } as ProduitPanier)
}


</script>