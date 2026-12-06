<template>
    <div class="flex flex-wrap gap-4 mt-3">
    <AppProductCard class="hover:cursor-pointer " v-for="produit in produits" :key="produit.idProduit" :idProduit=produit.idProduit :nom=produit.nom :prixUnitaire=produit.prixUnitaire :description=produit.description  :stock=produit.stock :photoUrl= produit.photoUrl :producteur=produit.producteur :contenance=produit.contenance :unite=produit.unite :ingredients=produit.ingredients :allergenes=produit.allergenes :conservation=produit.conservation :createdAt=produit.createdAt :updatedAt=produit.updatedAt :idCategorie=produit.idCategorie :categorie=produit.categorie :origine=produit.origine ></AppProductCard>
    </div>
</template>

<script setup lang="ts">
import type { Produit } from '~/types/produit'

defineProps<{ produits: Produit[] }>()

// const listeProduit:Product[] = [
//     {
//         idProduit: '1224',
//         nom: 'banane',
//         description: 'banane divoir ',
//         prixUnitaire: 60,
//         stock: 23
//     },
//     {
//         idProduit: '1224',
//         nom: 'banane',
//         description: 'banane divoir ',
//         prixUnitaire: 6,
//         stock: 2
//     }
// ]





</script>