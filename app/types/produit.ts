// Valeurs de l'enum Origine du backend (sans accents ni tirets : voir utils/origine.ts pour l'affichage)
export type Origine = 'GERS' | 'AVEYRON' | 'HAUTE_GARONNE' | 'TARN' | 'ARIEGE' | 'PYRENEES'

export interface Label {
  idLabel: string
  nom: string
  icone: string | null // clé d'icône (bio, feuille, goutte...) ou null
}

export interface LignePanier {
  produit: Produit
  quantite: number
}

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
  origine: Origine
  createdAt: string
  updatedAt: string
  idCategorie: string
  categorie: {
    idCategorie: string
    nom: string
  }
  labels: Label[]
  producteur: { idProducteur: string; nom: string; specialite: string }
}
