import type { Origine } from '~/types/produit'

// Libellés d'affichage : l'enum du backend ne contient ni accents ni tirets
const LIBELLES_ORIGINE: Record<Origine, string> = {
  GERS: 'Gers',
  AVEYRON: 'Aveyron',
  HAUTE_GARONNE: 'Haute-Garonne',
  TARN: 'Tarn',
  ARIEGE: 'Ariège',
  PYRENEES: 'Pyrénées',
}

// Liste ordonnée des origines (ordre d'affichage dans les listes et les filtres)
export const ORIGINES: readonly Origine[] = ['GERS', 'AVEYRON', 'HAUTE_GARONNE', 'TARN', 'ARIEGE', 'PYRENEES']

export function libelleOrigine(origine: Origine): string {
  return LIBELLES_ORIGINE[origine] ?? origine
}
