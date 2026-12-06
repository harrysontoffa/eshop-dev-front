<template>
  <aside class="w-full shrink-0 rounded-box bg-[#E8EEDF] p-4 shadow-md lg:w-64" aria-label="Filtres des produits">

    <div class="flex items-center justify-between gap-2">
      <h2 class="flex items-center gap-2 text-sm font-bold text-primary">
        <Icon name="lucide:sliders-horizontal" class="size-4" />
        Filtrer les produits
        <span v-if="nbFiltresActifs" class="badge badge-primary badge-sm">{{ nbFiltresActifs }}</span>
      </h2>
      <div class="flex items-center gap-3">
        <button type="button" class="text-xs font-semibold text-primary underline" @click="emit('reinitialiser')">
          Réinitialiser
        </button>
        <!-- Sur mobile, le panneau se replie pour ne pas repousser les produits trop bas -->
        <button
          type="button"
          class="grid size-8 place-items-center rounded-full text-primary lg:hidden"
          :aria-expanded="ouvert"
          aria-controls="panneau-filtres"
          :aria-label="ouvert ? 'Masquer les filtres' : 'Afficher les filtres'"
          @click="ouvert = !ouvert"
        >
          <Icon :name="ouvert ? 'lucide:chevron-up' : 'lucide:chevron-down'" class="size-5" />
        </button>
      </div>
    </div>

    <div id="panneau-filtres" :class="ouvert ? 'block' : 'hidden'" class="lg:block">

      <!-- 1. Origine (OU entre les cases) -->
      <fieldset class="mt-4 border-t border-base-300 pt-4">
        <legend class="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
          <Icon name="lucide:map-pin" class="size-4 text-base-content/60" />
          Origine
        </legend>
        <p v-if="optionsOrigine.length === 0" class="text-xs text-base-content/60">Aucune origine.</p>
        <label
          v-for="option in optionsOrigine"
          :key="option.origine"
          class="mb-2 flex cursor-pointer items-center gap-2 text-sm text-base-content"
        >
          <input v-model="origines" type="checkbox" :value="option.origine" class="checkbox checkbox-primary checkbox-sm" />
          {{ libelleOrigine(option.origine) }}
          <span class="text-base-content/60">({{ option.nombre }})</span>
        </label>
      </fieldset>

      <!-- 2. Producteurs (OU entre les cases) -->
      <fieldset class="mt-4 border-t border-base-300 pt-4">
        <legend class="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
          <Icon name="lucide:tractor" class="size-4 text-base-content/60" />
          Producteurs
        </legend>
        <p v-if="optionsProducteur.length === 0" class="text-xs text-base-content/60">Aucun producteur.</p>
        <label
          v-for="option in optionsProducteur"
          :key="option.idProducteur"
          class="mb-2 flex cursor-pointer items-center gap-2 text-sm text-base-content"
        >
          <input v-model="producteurs" type="checkbox" :value="option.idProducteur" class="checkbox checkbox-primary checkbox-sm" />
          {{ option.nom }}
          <span class="text-base-content/60">({{ option.nombre }})</span>
        </label>
      </fieldset>

      <!-- 3. Labels (ET : le produit doit avoir tous les labels cochés) -->
      <fieldset class="mt-4 border-t border-base-300 pt-4">
        <legend class="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
          <Icon name="lucide:leaf" class="size-4 text-base-content/60" />
          Labels
        </legend>
        <p v-if="chargementLabels" class="text-xs text-base-content/60">Chargement des labels...</p>
        <p v-else-if="erreurLabels" class="text-xs text-error">{{ erreurLabels }}</p>
        <p v-else-if="optionsLabel.length === 0" class="text-xs text-base-content/60">Aucun label.</p>
        <template v-else>
          <label
            v-for="option in optionsLabel"
            :key="option.idLabel"
            class="mb-2 flex cursor-pointer items-center gap-2 text-sm text-base-content"
          >
            <input v-model="idLabels" type="checkbox" :value="option.idLabel" class="checkbox checkbox-primary checkbox-sm" />
            {{ option.nom }}
            <span class="text-base-content/60">({{ option.nombre }})</span>
          </label>
        </template>
      </fieldset>

      <!-- 4. Prix : deux curseurs, valeurs en centimes pour éviter les arrondis des décimaux -->
      <fieldset class="mt-4 border-t border-base-300 pt-4">
        <legend class="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
          <Icon name="lucide:euro" class="size-4 text-base-content/60" />
          Prix
        </legend>

        <label for="prix-min" class="text-xs text-base-content/70">Minimum</label>
        <input
          id="prix-min"
          type="range"
          :min="prixBorneMin"
          :max="prixBorneMax"
          step="1"
          :value="prixMin"
          :disabled="prixBorneMin === prixBorneMax"
          :aria-valuetext="formaterPrix(prixMin)"
          class="range range-primary range-xs w-full"
          @input="onPrixMin"
        />

        <label for="prix-max" class="mt-2 block text-xs text-base-content/70">Maximum</label>
        <input
          id="prix-max"
          type="range"
          :min="prixBorneMin"
          :max="prixBorneMax"
          step="1"
          :value="prixMax"
          :disabled="prixBorneMin === prixBorneMax"
          :aria-valuetext="formaterPrix(prixMax)"
          class="range range-primary range-xs w-full"
          @input="onPrixMax"
        />

        <div class="mt-3 flex justify-between text-xs text-base-content" aria-live="polite">
          <span class="rounded-md border border-base-300 bg-base-100 px-2 py-1">{{ formaterPrix(prixMin) }}</span>
          <span class="rounded-md border border-base-300 bg-base-100 px-2 py-1">{{ formaterPrix(prixMax) }}</span>
        </div>
      </fieldset>

      <button type="button" class="btn btn-outline btn-primary mt-6 w-full rounded-full" @click="emit('reinitialiser')">
        <Icon name="lucide:rotate-ccw" class="size-4" />
        Effacer les filtres
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { Label, Origine, Produit } from '~/types/produit'
import { ORIGINES, libelleOrigine } from '~/utils/origine'

const props = defineProps<{
  produits: Produit[]        // liste COMPLÈTE : sert aux options et aux compteurs
  labels: Label[]            // labels chargés via GET /label
  chargementLabels: boolean
  erreurLabels: string | null
  prixBorneMin: number       // en centimes
  prixBorneMax: number       // en centimes
}>()

// Filtres choisis : l'état vit dans la page, qui fait le filtrage
const origines = defineModel<Origine[]>('origines', { required: true })
const producteurs = defineModel<string[]>('producteurs', { required: true }) // idProducteur
const idLabels = defineModel<string[]>('idLabels', { required: true })
const prixMin = defineModel<number>('prixMin', { required: true })           // en centimes
const prixMax = defineModel<number>('prixMax', { required: true })           // en centimes

const emit = defineEmits<{ reinitialiser: [] }>()

const ouvert = ref(false)

// Compte les produits par clé (une clé = une origine, un producteur ou un label)
function compter(cles: (p: Produit) => string[]) {
  const compte = new Map<string, number>()
  for (const produit of props.produits) {
    for (const cle of cles(produit)) compte.set(cle, (compte.get(cle) ?? 0) + 1)
  }
  return compte
}

// Seules les origines présentes dans les produits, dans l'ordre de ORIGINES
const optionsOrigine = computed(() => {
  const compte = compter(p => [p.origine])
  return ORIGINES
    .filter(origine => compte.has(origine))
    .map(origine => ({ origine, nombre: compte.get(origine)! }))
})

// Producteurs réels, sans doublons (identifiés par idProducteur), triés par nom
const optionsProducteur = computed(() => {
  const parId = new Map<string, { idProducteur: string, nom: string, nombre: number }>()
  for (const { producteur } of props.produits) {
    if (!producteur) continue
    const existant = parId.get(producteur.idProducteur)
    if (existant) existant.nombre++
    else parId.set(producteur.idProducteur, { idProducteur: producteur.idProducteur, nom: producteur.nom, nombre: 1 })
  }
  return [...parId.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
})

const optionsLabel = computed(() => {
  const compte = compter(p => (p.labels ?? []).map(l => l.idLabel))
  return props.labels.map(label => ({ ...label, nombre: compte.get(label.idLabel) ?? 0 }))
})

const nbFiltresActifs = computed(() =>
  origines.value.length + producteurs.value.length + idLabels.value.length
  + (prixMin.value > props.prixBorneMin || prixMax.value < props.prixBorneMax ? 1 : 0),
)

function formaterPrix(centimes: number) {
  return (centimes / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

// Le min ne peut pas dépasser le max (et inversement) : on bloque le curseur
// et on remet sa position à jour même si la valeur du modèle ne change pas.
function onPrixMin(event: Event) {
  const input = event.target as HTMLInputElement
  prixMin.value = Math.min(Number(input.value), prixMax.value)
  input.value = String(prixMin.value)
}

function onPrixMax(event: Event) {
  const input = event.target as HTMLInputElement
  prixMax.value = Math.max(Number(input.value), prixMin.value)
  input.value = String(prixMax.value)
}
</script>
