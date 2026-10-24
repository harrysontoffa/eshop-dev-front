<template>
    <div class="mx-auto w-full max-w-3xl px-4">
        <h1 class="text-2xl mb-2 mt-2 font-semibold text-primary">Ajouter un produit</h1>
        <p class="text-xs text-base-content/70 mb-2">Les champs marqués d'un <span class="text-error">*</span> sont obligatoires.</p>
      <form @submit.prevent="soumettre()" class="flex   bg-gray-200/50 border border-gray-400/60  shadow-2xs flex-col gap-2" novalidate>
        <!-- Bloc 1 : informations générales -->
        <fieldset :disabled="etat === 'envoi'" class="fieldset w-full rounded-box border border-base-300 bg-base-200/50 p-4">
          <legend class="fieldset-legend   text-lg font-semibold text-primary">
            Informations générales
          </legend>

          <div class="flex flex-col gap-3">
            <!-- Nom -->
            <div class="flex flex-col gap-1">
              <label for="nom" class="text-sm font-medium text-base-content">
                Nom du produit <span class="text-error" aria-hidden="true">*</span>
              </label>
              <input
              v-model="nom"
                id="nom"
                name="nom"
                type="text"
                required
                maxlength="100"
                placeholder="Ex. : Miel de lavande"
                class="input input-bordered bg-gray-300/20  w-full focus:outline-offset-0"
                :aria-describedby="afficherErreurNom? 'nom-erreur':undefined" :aria-invalid="afficherErreurNom? 'true':undefined"
                @blur="afficherErreur('nom')"
              />
                 <p id="nom-erreur" class="text-red-500 font-semibold text-xs "  v-if="afficherErreurNom">{{ erreursAffichees.nom }}</p>

            </div>

            <!-- Description -->
            <div class="flex flex-col gap-1">
              <label for="description" class="text-sm font-medium text-base-content">
                Description <span class="text-error" aria-hidden="true">*</span>
              </label>
              <textarea
              maxlength="255"
              v-model="description"
                id="description"
                name="description"
                rows="5"
                required
                placeholder="Décrivez le produit, son origine, sa fabrication..."
                class="textarea textarea-bordered bg-gray-300/20  w-full focus:outline-offset-0"
                :aria-describedby="afficherErreurDescription? 'description-erreur':undefined" :aria-invalid="afficherErreurDescription? 'true':undefined"
                @blur="afficherErreur('description')"
              ></textarea>
                 <p id="description-erreur" class="text-red-500 font-semibold text-xs "  v-if="afficherErreurDescription">{{ erreursAffichees.description }}</p>
            </div>



          </div>
        </fieldset>

        <!-- Bloc 2 : prix et stock -->
        <fieldset :disabled="etat === 'envoi'" class="fieldset w-full rounded-box border border-base-300 bg-base-200/50 p-6">
          <legend class="fieldset-legend px-2 text-lg font-semibold text-primary">
            Prix et stock
          </legend>

          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <!-- Prix -->
            <div class="flex flex-col gap-1">
              <label for="prix" class="text-sm font-medium text-base-content">
                Prix <span class="text-error" aria-hidden="true">*</span>
              </label>
              <label class="input bg-gray-300/20  input-bordered flex w-full items-center gap-2 focus-within:outline-offset-0">
                <!-- Pas de v-model : il convertirait la saisie en nombre (voir onPrixSaisi) -->
                <input
                  :value="prix"
                  @input="onPrixSaisi"
                  @blur="afficherErreur('prix')"
                  id="prix"
                  name="prix"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="0.01"
                  required
                  max="99999999.99"
                  placeholder="0.00"
                  class="grow"
                  :aria-describedby="afficherErreurPrix? 'prix-erreur':undefined" :aria-invalid="afficherErreurPrix? 'true':undefined"
                />
                <span class="font-medium text-base-content/60" aria-hidden="true">€</span>
              </label>
                 <p id="prix-erreur" class="text-red-500 font-semibold text-xs "  v-if="afficherErreurPrix">{{ erreursAffichees.prix }}</p>
            </div>

            <!-- Stock -->
            <div class="flex flex-col gap-1">
              <label for="stock" class="text-sm font-medium text-base-content">
                Quantité en stock <span class="text-error" aria-hidden="true">*</span>
              </label>
              <input
                :value="stock"
                @input="onStockSaisi"
                @blur="afficherErreur('stock')"
                id="stock"
                name="stock"
                type="number"
                inputmode="numeric"
                min="0"
                step="1"
                required
                 max="65535"
                placeholder="0"
                class="input bg-gray-300/20  input-bordered w-full focus:outline-offset-0"
                :aria-describedby="afficherErreurStock? 'stock-erreur':undefined" :aria-invalid="afficherErreurStock? 'true':undefined"
              />
                 <p id="stock-erreur" class="text-red-500 font-semibold text-xs "  v-if="afficherErreurStock">{{ erreursAffichees.stock }}</p>
            </div>
          </div>
        </fieldset>

        <!-- Bloc 3 : image -->
        <fieldset :disabled="etat === 'envoi'" class="fieldset w-full rounded-box border border-base-300 bg-base-200/50 p-6">
          <legend class="fieldset-legend px-2 text-lg font-semibold text-primary">
            Image du produit
          </legend>

          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1">
              <label for="image" class="text-sm font-medium text-base-content">
                Photo <span class="text-error" aria-hidden="true">*</span>
              </label>
              <input
               ref="inputImage"
               @change="onFichierChoisi"
                id="image"
                name="image"
                required
                type="file"
                accept="image/png, image/jpeg, image/webp"
                class="file-input bg-gray-300/20  file-input-bordered w-full"
                :aria-describedby="erreurImage ? 'image-erreur image-aide' : 'image-aide'"
                :aria-invalid="erreurImage ? 'true' : undefined"
              />
              <p v-if="erreurImage" id="image-erreur" class="text-sm text-error">{{ erreurImage }}</p>

              <p id="image-aide" class="text-xs   text-base-content/60">
                Formats acceptés : JPG, PNG ou WebP, 2 Mo maximum.
              </p>
            </div>

            <!-- Zone d'aperçu -->
            <div class="flex h-48 w-full bg-gray-300/20 items-center justify-center overflow-hidden rounded-box border-2 border-dashed border-base-300 bg-base-100 text-base-content/50">
              <img
                v-if="apercu"
                :src="apercu"
                alt="Aperçu de l'image du produit"
                class="h-full w-full object-contain"
              />
              <span  v-else>Aperçu de l'image</span>
            </div>
          </div>
        </fieldset>

        <!-- Zones annoncées par les lecteurs d'écran : elles restent dans le DOM, seul leur contenu change -->
        <div role="alert">
          <div v-if="etat ==='erreur'" class="alert text-sm alert-error">
              <Icon name="feather:alert-circle" class="size-5" aria-hidden="true" />
              <span id="affichageSatus"> {{ messageErreur }} </span>
          </div>
        </div>
        <div role="status">
          <div v-if="etat ==='succes'" class="alert text-sm alert-success">
              <Icon name="feather:check-circle" class="size-5" aria-hidden="true" />
              <span>Le produit a bien été enregistré.</span>
          </div>
          <span v-if="etat === 'envoi'" class="sr-only">Enregistrement du produit en cours…</span>
        </div>

        <!-- Actions -->
        <p v-if="resumeErreursFormulaire() && etat !== 'envoi'" id="aide-soumission" class="text-xs text-base-content/70 sm:text-right">
          {{ resumeErreursFormulaire() }}
        </p>
        <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <NuxtLink to="/admin" class="btn  btn-ghost">
            Annuler
          </NuxtLink>
          <button
            type="submit"
            :disabled="disabledBtn()"
            :aria-busy="etat === 'envoi' ? 'true' : undefined"
            :aria-describedby="resumeErreursFormulaire() ? 'aide-soumission' : undefined"
            class="btn btn-primary px-8"
          >
            <span v-if="etat === 'envoi'" class="loading loading-spinner loading-sm" aria-hidden="true"></span>
            {{ etat === 'envoi' ? 'Enregistrement…' : 'Enregistrer le produit' }}
          </button>
        </div>


      </form>
    </div>

</template>
<script setup lang="ts">
definePageMeta({
    layout: 'admin',
    middleware:'admin'
})
import type { Produit } from '~/types/produit'
type Champ = 'nom' | 'description' | 'prix' | 'stock'
const CHAMPS: Champ[] = ['nom', 'description', 'prix', 'stock']

const nom = ref('')
const description = ref('')
// Prix et stock : on garde la saisie brute (chaîne) au lieu d'un v-model.
// v-model sur un type="number" convertit en nombre : "10.0000000000000001" devient 10
// (arrondi silencieux) et une saisie illisible ("1e", "--2") devient '' comme un champ vide.
const prix = ref('')
const stock = ref('')
// true quand le navigateur n'arrive pas à lire la saisie (le champ renvoie alors '')
const prixIllisible = ref(false)
const stockIllisible = ref(false)
const image = ref<File | null>(null)
const apercu = ref<string | null>(null)
const inputImage = ref<HTMLInputElement | null>(null) // l'<input type="file">, pour pouvoir le vider
const erreurImage = ref<string | null>(null)

function onPrixSaisi(event: Event) {
  const input = event.target as HTMLInputElement
  prix.value = input.value
  prixIllisible.value = input.validity.badInput
}

function onStockSaisi(event: Event) {
  const input = event.target as HTMLInputElement
  stock.value = input.value
  stockIllisible.value = input.validity.badInput
}

const NOM_MIN = 3
const NOM_MAX = 100 // identique au maxlength du champ
const DESCRIPTION_MIN = 3
const DESCRIPTION_MAX = 255 // identique au maxlength du champ
const PRIX_MAX = 99999999.99 // comme le DTO et le Decimal(10,2) : 8 chiffres avant le point, 2 après
const STOCK_MAX = 65535

// Nom : lettres de toutes langues (accents, œ, ç...), chiffres, espaces et ponctuation courante.
// (?=.*[\p{L}\p{N}]) impose au moins une lettre ou un chiffre (refuse "---" ou "...").
const nomProduitRegex = /^(?=.*[\p{L}\p{N}])[\p{L}\p{M}\p{N} '’.,:;!?&()\-+%#°/"«»]+$/u

// Prix écrit en décimal (sans exposant) ; le groupe capture les décimales.
// Le signe moins est accepté ici pour pouvoir afficher "supérieur à 0" plutôt qu'une erreur de format.
const prixRegex = /^-?(?:\d+|\d*\.(\d+))$/

// Stock : nombre entier (signe moins accepté ici pour afficher "négatif")
const stockRegex = /^-?\d+$/

// Chaque fonction renvoie le message d'erreur, ou null si la valeur est valide.
// Les espaces de début et de fin sont ignorés (ils sont aussi retirés à l'envoi).
function validerNom(valeur: string): string | null {
  const nettoye = valeur.trim()
  if (nettoye === '') return 'Le nom est obligatoire.'
  if (nettoye.length < NOM_MIN || nettoye.length > NOM_MAX) return 'Le nom doit contenir entre 3 et 100 caractères.'
  if (!nomProduitRegex.test(nettoye)) return 'Le nom ne peut contenir que des lettres, des chiffres, des espaces et la ponctuation courante.'
  return null
}

function validerDescription(valeur: string): string | null {
  const nettoyee = valeur.trim()
  if (nettoyee === '') return 'La description est obligatoire.'
  if (nettoyee.length < DESCRIPTION_MIN || nettoyee.length > DESCRIPTION_MAX) return 'La description doit contenir entre 3 et 255 caractères.'
  return null
}

function validerPrix(brut: string, illisible: boolean): string | null {
  if (illisible) return 'Le prix doit être un nombre (ex. : 12.50).'
  const valeur = brut.trim()
  if (valeur === '') return 'Le prix est obligatoire.'
  const morceaux = prixRegex.exec(valeur)
  if (!morceaux) return 'Le prix doit être un nombre (ex. : 12.50).'
  if (Number(valeur) <= 0) return 'Le prix doit être supérieur à 0.'
  // Les zéros finaux ne changent pas la valeur ("12.50" = "12.5") ; au-delà, on refuse au lieu d'arrondir
  if ((morceaux[1] ?? '').replace(/0+$/, '').length > 2) return 'Le prix ne peut pas avoir plus de 2 décimales.'
  if (Number(valeur) > PRIX_MAX) return 'Le prix ne peut pas dépasser 99 999 999,99 €.'
  return null
}

function validerStock(brut: string, illisible: boolean): string | null {
  if (illisible) return 'Le stock doit être un nombre entier.'
  const valeur = brut.trim()
  if (valeur === '') return 'Le stock est obligatoire.'
  if (!stockRegex.test(valeur)) return 'Le stock doit être un nombre entier, sans décimales.'
  const quantite = Number(valeur)
  if (quantite < 0) return 'Le stock ne peut pas être négatif.'
  if (quantite > STOCK_MAX) return 'Le stock ne peut pas dépasser 65 535.'
  return null
}

// Erreur de chaque champ calculée sur sa valeur actuelle : seule source de vérité
// pour l'affichage des erreurs, le bouton et la soumission.
const erreurs = computed<Record<Champ, string | null>>(() => ({
  nom: validerNom(nom.value),
  description: validerDescription(description.value),
  prix: validerPrix(prix.value, prixIllisible.value),
  stock: validerStock(stock.value, stockIllisible.value),
}))

// Rien n'a été tapé : pas d'erreur "obligatoire" pendant la saisie (seulement à la soumission)
function rienSaisi(champ: Champ) {
  if (champ === 'prix') return prix.value === '' && !prixIllisible.value
  if (champ === 'stock') return stock.value === '' && !stockIllisible.value
  return (champ === 'nom' ? nom.value : description.value) === ''
}

const DELAI_ERREUR = 1000 // ms sans frappe avant d'afficher une nouvelle erreur

// Message affiché sous chaque champ (null = aucun)
const erreursAffichees = reactive<Record<Champ, string | null>>({ nom: null, description: null, prix: null, stock: null })

function afficherErreur(champ: Champ) {
  erreursAffichees[champ] = rienSaisi(champ) ? null : erreurs.value[champ]
}

// Une nouvelle erreur n'apparaît qu'après DELAI_ERREUR ms sans frappe (on laisse l'utilisateur finir),
// mais une erreur déjà visible est mise à jour, ou effacée, immédiatement.
function surveillerChamp(champ: Champ, source: () => unknown) {
  watch(source, (_nouvelleValeur, _ancienneValeur, onCleanup) => {
    if (erreursAffichees[champ] !== null || erreurs.value[champ] === null || rienSaisi(champ)) {
      afficherErreur(champ)
      return
    }
    const minuteur = setTimeout(() => afficherErreur(champ), DELAI_ERREUR)
    onCleanup(() => clearTimeout(minuteur))
  })
}
surveillerChamp('nom', () => nom.value)
surveillerChamp('description', () => description.value)
surveillerChamp('prix', () => [prix.value, prixIllisible.value])
surveillerChamp('stock', () => [stock.value, stockIllisible.value])

const afficherErreurNom = computed(() => erreursAffichees.nom !== null)
const afficherErreurDescription = computed(() => erreursAffichees.description !== null)
const afficherErreurPrix = computed(() => erreursAffichees.prix !== null)
const afficherErreurStock = computed(() => erreursAffichees.stock !== null)

const TYPES_ACCEPTES = ['image/jpeg', 'image/png', 'image/webp']
const TAILLE_MAX = 2 * 1024 * 1024 // 2 Mo en octets

function refuserFichier(input: HTMLInputElement, message: string) {
  erreurImage.value = message
  input.value = '' // on vide le champ
  image.value = null
  apercu.value = null
}

function onFichierChoisi(event: Event) {
  const input = event.target as HTMLInputElement
  const fichier = input.files?.[0] ?? null

  erreurImage.value = null

  // On libère l'ancien aperçu avant d'en créer un nouveau
  if (apercu.value) URL.revokeObjectURL(apercu.value)

  if (!fichier) {
    image.value = null
    apercu.value = null
    return
  }

  if (!TYPES_ACCEPTES.includes(fichier.type)) {
    refuserFichier(input, 'Format non accepté (JPG, PNG ou WebP uniquement).')
    return
  }

  if (fichier.size === 0) {
    refuserFichier(input, 'Le fichier est vide.')
    return
  }

  if (fichier.size > TAILLE_MAX) {
    refuserFichier(input, 'Image trop lourde (2 Mo maximum).')
    return
  }

  image.value = fichier
  apercu.value = URL.createObjectURL(fichier)
}

// Renvoie la liste des champs obligatoires vides (les espaces seuls comptent comme vide).
// Une saisie illisible ou une image refusée n'est pas "manquante" mais invalide.
function champsManquants() {
  const manquants: string[] = []
  if (nom.value.trim() === '') manquants.push('nom')
  if (description.value.trim() === '') manquants.push('description')
  if (prix.value.trim() === '' && !prixIllisible.value) manquants.push('prix')
  if (stock.value.trim() === '' && !stockIllisible.value) manquants.push('stock')
  if (image.value === null && erreurImage.value === null) manquants.push('image')
  return manquants
}

// Renvoie la liste des champs remplis mais dont la valeur ne respecte pas les règles
function champsInvalides() {
  const manquants = champsManquants()
  const invalides: string[] = CHAMPS.filter(champ => erreurs.value[champ] !== null && !manquants.includes(champ))
  if (erreurImage.value !== null) invalides.push('image')
  return invalides
}

// Explique pourquoi le formulaire ne peut pas être envoyé ('' = formulaire valide)
function resumeErreursFormulaire() {
  const manquants = champsManquants()
  const invalides = champsInvalides()
  const morceaux: string[] = []
  if (manquants.length > 0) morceaux.push(`Champ(s) à compléter : ${manquants.join(', ')}.`)
  if (invalides.length > 0) morceaux.push(`Champ(s) à corriger : ${invalides.join(', ')}.`)
  return morceaux.join(' ')
}

function isDonneesValide() {
  return CHAMPS.every(champ => erreurs.value[champ] === null) && image.value !== null
}

function disabledBtn() {
  return etat.value === 'envoi' || !isDonneesValide()
}

const api = useApi()
const messageErreur = ref('')
const etat = ref<'repos'|'envoi'|'succes'|'erreur'>('repos')
let minuteurMessage: ReturnType<typeof setTimeout> | undefined

function reinitialiserFormulaire() {
  nom.value = ''
  description.value = ''
  prix.value = ''
  stock.value = ''
  prixIllisible.value = false
  stockIllisible.value = false
  image.value = null
  if (apercu.value) URL.revokeObjectURL(apercu.value)
  apercu.value = null
  if (inputImage.value) inputImage.value.value = ''
  erreurImage.value = null
  for (const champ of CHAMPS) erreursAffichees[champ] = null
}

function messageErreurApi(error: unknown) {
  const statut = (error as { statusCode?: number }).statusCode

  if (statut === 400) {
    const message = (error as { data?: { message?: string | string[] } }).data?.message
    const detail = Array.isArray(message) ? message.join(' · ') : (message ?? 'données invalides.')
    return `Le serveur a refusé les données : ${detail}`
  } else if (statut === 401 || statut === 403) {
    return 'Votre session a expiré ou vous n’avez pas l’autorisation de faire cette action.'
  } else if (statut === 404) {
    return 'Aucun producteur n’est associé à votre compte.'
  } else if (statut === 409) {
    return 'Vous proposez déjà un produit portant ce nom. Choisissez un autre nom.'
  } else if (statut === 413) {
    return 'Le fichier envoyé est trop lourd pour le serveur.'
  } else if (statut === 500) {
    return 'Erreur interne du serveur (500). Réessayez dans quelques instants.'
  } else if (statut === undefined) {
    return 'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.'
  }
  return 'Une erreur est survenue. Réessayez dans quelques instants.'
}

async function soumettre(){
  // Une seule requête à la fois, même si la fonction est appelée deux fois (double clic, double Entrée)
  if (etat.value === 'envoi') return
  // Sinon l'ancien minuteur pourrait remettre l'état à "repos" pendant ce nouvel envoi
  clearTimeout(minuteurMessage)

  if (!isDonneesValide() || image.value === null) {
    for (const champ of CHAMPS) erreursAffichees[champ] = erreurs.value[champ]
    etat.value = 'erreur'
    messageErreur.value = `Le formulaire n’a pas été envoyé. ${resumeErreursFormulaire()}`
    return
  }

  etat.value = 'envoi'
  messageErreur.value = ''
  try {
    const formData = new FormData()
    formData.append('nom', nom.value.trim())
    formData.append('description', description.value.trim())
    // Number(...) retire les zéros inutiles ("010.50" → "10.5"), comme le faisait v-model
    formData.append('prixUnitaire', String(Number(prix.value)))
    formData.append('stock', String(Number(stock.value)))
    formData.append('image', image.value)

    await api<Produit>('/produit', {
      method: 'POST',
      body: formData
    })
    reinitialiserFormulaire()
    etat.value = 'succes'
    minuteurMessage = setTimeout(() => (etat.value = 'repos'), 5000)

    //Définir les règles de détection des doublons dans le back (select)
  } catch (error) {
    // Les données saisies sont conservées pour pouvoir corriger et renvoyer.
    // Le message d'erreur reste affiché jusqu'au prochain envoi (pas de disparition automatique).
    etat.value = 'erreur'
    messageErreur.value = messageErreurApi(error)
  }
}

// Nettoyage quand on quitte la page
onBeforeUnmount(() => {
  if (apercu.value) URL.revokeObjectURL(apercu.value)
  clearTimeout(minuteurMessage)
})

</script>
