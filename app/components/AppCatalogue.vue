<template>
    <AppProductCard v-for="produit in data" :key="produit.idProduit" :idProduit=produit.idProduit :nom=produit.nom :prixUnitaire=produit.prixUnitaire :description=produit.description  :stock=produit.stock :photoUrl= produit.photoUrl ></AppProductCard>

</template>

<script setup lang="ts">
import AppProductCard, { type Product } from './AppProductCard.vue';

const api = useApi()
const etat = ref<'repos'|'envoi'|'succes'|'erreur'>('repos')
const messageErreur = ref('')

const data = ref<Product[]|any>([])

async function GetProduit() {

    try {
        const reponseApi = await api('/produit',{method: "GET"})
        etat.value= 'envoi'
        setTimeout(()=>(etat.value = 'repos' ), 5000)
        if(!reponseApi){
            etat.value='erreur'
            return messageErreur.value= 'aucune reponse de api'
        }
        etat.value='succes'
        data.value = reponseApi

        console.log(data.value)
        
        
    } catch (error) {
        etat.value='erreur'
        const statut = (error as { statusCode?: number }).statusCode
        console.log('erreur status', statut)
        console.error(error)
    }
    
}
 
GetProduit();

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