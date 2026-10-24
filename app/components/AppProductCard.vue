<template>
  <article class="w-80 overflow-hidden rounded-2xl bg-base-100 shadow-lg">

    <!-- Zone image : "relative" sert de repère aux éléments posés par-dessus -->
    <div class="relative aspect-[4/3] w-full">
      <img
        :src="imageUrl"
        :alt="props.nom"
        class="h-full w-full object-cover"
      />

      <!-- Ruban "Circuit court" en haut à gauche -->
      <div
        class="absolute left-0 top-0 flex w-14 flex-col items-center gap-1 bg-primary px-1 pb-5 pt-2 text-primary-content [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]"
      >
        <Icon name="lucide:tractor" class="size-6" />
        <span class="text-center text-[9px] font-semibold uppercase leading-tight tracking-wide">
          Circuit court
        </span>
      </div>

      <!-- Bouton favori en haut à droite -->
      <button
        type="button"
        aria-label="Ajouter aux favoris"
        class="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-base-100/80 text-base-content/40 transition hover:text-error"
      >
        <Icon name="feather:heart" class="size-6" />
      </button>

      <!-- Pastille de la région en bas à droite -->
      <div
        class="absolute bottom-3 right-3 flex size-20 flex-col items-center justify-center gap-1 rounded-full bg-base-100/95 text-base-content"
      >
        <Icon name="lucide:mountain-snow" class="size-7" />
        <span class="text-[10px] font-semibold uppercase tracking-wide">{{ props.description }}</span>
      </div>
    </div>

    <!-- Corps de la carte -->
    <div class="flex flex-col gap-2 p-4">

      <!-- Étiquette de la région -->
      <span
        class="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FCE4DC] px-3 py-1 text-sm font-semibold text-[#E0683A]"
      >
        <Icon name="feather:map-pin" class="size-4" />
        Pyrénée
      </span>

      <!-- Nom du produit -->
      <h3 class="text-xl font-semibold text-primary/60"> {{ props.nom }}</h3>

      <!-- Note et nombre d'avis -->
      <div class="flex items-center gap-2">
        <div class="flex text-yellow-400" aria-label="Note : 5 sur 5">
          <Icon v-for="n in 5" :key="n" name="feather:star" class="size-4 fill-current" />
        </div>
        <span class="text-sm text-base-content">(38 avis)</span>
      </div>

      <!-- Prix -->
      <div>
        <p class="text-2xl font-bold text-primary">{{props.prixUnitaire}}€</p>
        <p class="text-base text-base-content/70">{{ props.prixUnitaire * 1.2 }} €/L</p>
      </div>

      <!-- Bouton d'ajout au panier -->
      <button type="button" class="btn btn-primary mt-2 w-full">
        <Icon name="feather:shopping-cart" class="size-5" />
        Ajouter au panier
      </button>

      <hr class="mt-2 border-base-300" />
    </div>

  </article>
</template>

<script setup lang="ts">

export interface Product{
    idProduit: string,
    nom: string,
    prixUnitaire: number,
    description: string,
    stock: number,
    photoUrl: string

} 

const props = defineProps<Product>()
const config = useRuntimeConfig()
const imageUrl = computed(() => `${config.public.apiBase}${props.photoUrl}`)

</script>