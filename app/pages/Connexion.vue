<template>
  <section class="flex min-h-[80vh] items-center justify-center px-4 py-12">
    <div class="w-full max-w-md rounded-box bg-base-100 p-6 shadow-sm md:p-10">

      <header class="mb-8 text-center">
        <h1 class="font-serif text-4xl text-primary">Se connecter</h1>
        <p class="mt-2 text-base-content/70">
          Heureux de vous revoir parmi nos producteurs.
        </p>
      </header>

      <form @submit.prevent="Login()" class="space-y-5" novalidate>

        <div class="flex flex-col gap-1">
          <label for="email" class="text-sm font-medium">Adresse e-mail</label>
          <label class="input w-full">
            <Icon name="feather:mail" class="size-4 opacity-60" aria-hidden="true" />
            <input v-model="email" id="email" name="email" type="email" class="grow" required autocomplete="email" placeholder="vous@exemple.fr" />
          </label>
          <p class="text-red-500 font-semibold text-xs " v-if="afficherErreurEmail">email invalide</p>
        </div>

        <div class="flex flex-col gap-1">
          <div class="flex items-center justify-between">
            <label for="motDePasse" class="text-sm font-medium">Mot de passe</label>
            
          </div>
          <label class="input w-full">
            <Icon name="feather:lock" class="size-4 opacity-60" aria-hidden="true" />
            <input v-model="password" id="motDePasse" name="motDePasse" type="password" class="grow" required autocomplete="current-password" />
          </label>
        </div>

        <label class="flex cursor-pointer items-center gap-3">
          <input type="checkbox" name="seSouvenir" class="checkbox checkbox-primary checkbox-sm" />
          <span class="text-sm">Se souvenir de moi</span>
        </label>

        <!-- Zone des messages (succès / erreur) : à afficher plus tard avec v-if -->
       <div aria-live="polite" >
        <div v-if="etat ==='erreur'" role="status" class="alert text-sm alert-error">
            <Icon name="feather:check-circle" class="size-5" aria-hidden="true" />
            <span id="affichageSatus"> {{ messageErreur }} </span>
        </div>
        
        </div>

        <button :disabled="disabledBtn()"  type="submit" class="btn btn-primary w-full">
          <Icon name="feather:log-in" class="size-4" aria-hidden="true" />
          Se connecter
        </button>

        <div class="divider text-xs text-base-content/50">ou</div>
         <div class="flex flex-col items-center justify-center gap-3">

         
        <p class="text-center text-sm text-base-content/70">
          Pas encore de compte ?
          <NuxtLink to="/inscription" class="link link-primary font-medium">Créer un compte</NuxtLink>
          
        </p>
        <NuxtLink to="/mot-de-passe-oublie" class="link link-primary text-xs ">
              Mot de passe oublié ?
        </NuxtLink>
        </div>
      </form>

    </div>
  </section>
</template>

<script setup lang="ts">
const email =ref('')
const password = ref('')
//email
const emailPourErreur = ref('') // va recuperer la valdur final de limage a chaque clique
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

watch(email, (nouvelleValeur, _anciennevaleur, onCleanup)=>{
    const minuteur = setTimeout(()=>{
        emailPourErreur.value=nouvelleValeur
    }, 1000)
    onCleanup(()=>clearTimeout(minuteur))
})
const afficherErreurEmail=computed(()=>{
    const valeur = emailPourErreur.value.trim()
    return valeur.length>0 && !emailRegex.test(valeur)
})
const api = useApi()
 const messageErreur = ref('')
 const etat = ref<'repos'|'envoi'|'succes'|'erreur'>('repos')
 function disabledBtn(){
  if(!password.value ||  !emailRegex.test(email.value.trim()))return true
 }
async function Login(){
    if(!password.value ||  !emailRegex.test(email.value.trim()))return
    try {
      etat.value= 'envoi'
         const reponseApi = await api<{accessToken: string}>('/auth/connexion',{
            method: 'POST',
            body: {
              mail: email.value,
              motDePasse: password.value,
            }
            
        })
        const token = reponseApi.accessToken
        const tokenCookie = useCookie('token')
        tokenCookie.value= token
        etat.value= 'succes'
        await navigateTo('/acceuil')
    } catch (error) {
      etat.value='erreur'
      setTimeout(()=>(etat.value = 'repos' ), 3000)
      const statut = (error as { statusCode?: number }).statusCode

        if (statut === 404) {
            messageErreur.value = 'Cette adresse e-mail n\'est associer a aucun compte'
        } else if (statut === 401) {
            messageErreur.value = 'Certaines informations de connexion sont invalides.'
        } else if (statut === undefined) {
            messageErreur.value = 'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.'
        } else {
            messageErreur.value = 'Une erreur est survenue. Réessayez dans quelques instants.'
        }
        
    }
}


</script>

