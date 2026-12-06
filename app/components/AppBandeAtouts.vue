<template>
  <!-- Bande de réassurance (accueil + catalogue) -->
  <div class="grid grid-cols-1 gap-4 bg-[#FAF3E7] px-6 py-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
    <div
      v-for="(atout, index) in atouts"
      :key="atout.titre"
      class="flex items-center gap-3 lg:px-6"
      :class="index > 0 ? 'lg:border-l lg:border-primary' : ''"
    >
      <Icon :name="atout.icone" class="size-10 shrink-0 text-primary" aria-hidden="true" />
      <p class="text-xs leading-tight text-primary">
        <strong class="block">{{ atout.titre }}</strong>
        {{ atout.texte }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const atouts = [
  { icone: 'lucide:leaf', titre: 'Produits locaux', texte: 'Directement des producteurs de notre région' },
  { icone: 'lucide:truck', titre: 'Livraison rapide', texte: 'En 2 à 5 jours partout en France' },
  { icone: 'lucide:shield-check', titre: 'Paiement Sécurisé', texte: 'CB, Apple, Paypal' },
  { icone: 'lucide:heart', titre: 'Une agriculture durable', texte: 'Pour une consommation plus responsable' },
]
</script>
