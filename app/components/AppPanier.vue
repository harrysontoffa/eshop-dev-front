<template>
  <div> nombren d'article : {{ nbrArticle }}</div>
  <div class="flex flex-wrap gap-4 mt-3">
    <AppProductCard class="hover:cursor-pointer " v-for="produit in articles" :key="produit.produit.idProduit" :idProduit=produit.produit.idProduit :nom=produit.produit.nom :prixUnitaire=produit.produit.prixUnitaire :description=produit.produit.description  :stock=produit.produit.stock :photoUrl= produit.produit.photoUrl :producteur=produit.produit.producteur :contenance=produit.produit.contenance :unite=produit.produit.unite :ingredients=produit.produit.ingredients :allergenes=produit.produit.allergenes :conservation=produit.produit.conservation :createdAt=produit.produit.createdAt :updatedAt=produit.produit.updatedAt :idCategorie=produit.produit.idCategorie :categorie=produit.produit.categorie :origine=produit.produit.origine ></AppProductCard>
    </div>
</template>

<script setup lang="ts">
const {   nombreArticles,articles, } = usePanier()
 const nbrArticle = nombreArticles
// Pas de copie "articles.value" ici : le template lit directement "articles",
// la liste se met donc à jour à chaque ajout / retrait / suppression
</script>