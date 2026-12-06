export function useFavoris() {
  // État partagé : toutes les pages qui appellent useFavoris() voient la même liste
  const favoris = useState<string[]>('favoris', () => [])

  // Relit la liste sauvegardée dans le localStorage
  function charger() {
    const saved = localStorage.getItem('user_favorites')
    favoris.value = saved ? JSON.parse(saved) : []
  }

  // Indique si un produit est dans les favoris
  function estFavori(idProduit: string) {
    return favoris.value.includes(idProduit)
  }

  // Ajoute ou retire un produit, puis sauvegarde
  function basculer(idProduit: string) {
    favoris.value = estFavori(idProduit)
      ? favoris.value.filter(id => id !== idProduit)
      : [...favoris.value, idProduit]
    localStorage.setItem('user_favorites', JSON.stringify(favoris.value))
  }

  return { favoris, charger, estFavori, basculer }
}