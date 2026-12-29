    import {ref, computed} from 'vue'
import type {Produit} from '../types/produit'    
import type {LignePanier} from '../types/produit'    


const articles= ref<LignePanier[]>([])
const estInitialise = ref(false)

    export function usePanier(){
        const CLE_STOCKAGE='mon_panier'
        // Remplace le panier en mémoire par le texte enregistré (null = aucun panier → panier vide)
        const charger = (sauvegarde: string | null) => {
            try{
                articles.value = sauvegarde ? JSON.parse(sauvegarde) : []
            } catch (e){
                console.error('Erreur lors de la lecture du panier:', e)
            }
        }

        if(!estInitialise.value && typeof window!='undefined'){
            charger(localStorage.getItem(CLE_STOCKAGE))

            // Synchronisation entre onglets : quand un AUTRE onglet modifie le localStorage,
            // le navigateur déclenche "storage" ici → on recharge le panier, pour qu'un onglet
            // resté ouvert n'écrase pas le panier avec un vieux contenu au prochain ajout.
            // (e.key === null : l'autre onglet a fait localStorage.clear())
            window.addEventListener('storage', (e) => {
                if (e.key === CLE_STOCKAGE || e.key === null) {
                    charger(e.newValue)
                }
            })

            estInitialise.value=true
        }

        // Enregistre le panier dans le localStorage.
        // Appelée directement par chaque fonction qui modifie le panier (pas de watch :
        // un watch créé dans un composant s'arrête quand ce composant est détruit).
        const sauvegarder = () => {
            localStorage.setItem(CLE_STOCKAGE, JSON.stringify(articles.value))
        }

        const nombreArticles = computed (()=>articles.value.reduce((total,ligne)=>total + ligne.quantite, 0))
        const totalPanier= computed(()=>articles.value.reduce(
            (total,ligne)=>total + Number(ligne.produit.prixUnitaire)*ligne.quantite,0
        ))

        const estVide = computed(()=>articles.value.length===0)

        const ajouterArticle = (produit: Produit, quantite: number = 1) => {
            if (quantite <= 0 || produit.stock <= 0) return

            const ligneExistante = articles.value.find(
                (ligne) => ligne.produit.idProduit === produit.idProduit
            )

            if (ligneExistante) {
                // On ne dépasse pas le stock disponible
                ligneExistante.quantite = Math.min(ligneExistante.quantite + quantite, produit.stock)
            } else {
                articles.value.push({
                    produit,
                    quantite: Math.min(quantite, produit.stock)
                })
            }

            sauvegarder()
        }
        const retirerArticle = (produit: Produit, quantite: number = 1) => {
            if (quantite <= 0 ) return

            const ligneExistante = articles.value.find(
                (ligne) => ligne.produit.idProduit === produit.idProduit
            )
            // Produit absent du panier : rien à retirer
            if (!ligneExistante) return 
                // Produit present dans le panier , on reduis la quantite et on retire du tableau 
                const nouvelleQuantite = ligneExistante.quantite - quantite
             if (nouvelleQuantite>0) {
                ligneExistante.quantite = nouvelleQuantite
            } else {
                articles.value= articles.value.filter((ligne)=>ligne.produit.idProduit !== produit.idProduit)
            }

            sauvegarder()
        }
        const supprimerArticle = (produit: Produit, quantite: number = 1) => {
            if (quantite <= 0 ) return

            const ligneExistante = articles.value.find(
                (ligne) => ligne.produit.idProduit === produit.idProduit
            )
            // Produit absent du panier : rien à retirer
            if (!ligneExistante) return 
                
             
                articles.value= articles.value.filter((ligne)=>ligne.produit.idProduit !== produit.idProduit)
            

            sauvegarder()
        }

        return {
            articles,
            nombreArticles,
            totalPanier,
            estVide,
            ajouterArticle,
            retirerArticle,
            supprimerArticle
        }
    }
