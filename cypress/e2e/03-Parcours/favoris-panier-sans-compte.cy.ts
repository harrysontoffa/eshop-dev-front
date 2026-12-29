/// <reference types="cypress" />

// Pré-requis : le catalogue contient au moins un produit en stock.
describe('Parcours SANS connexion : favoris et panier', () => {
  beforeEach(() => {
    cy.visit('/catalogue')
    cy.get('html[data-hydrated="true"]')
  })

  it('ajoute un produit aux favoris puis au panier, puis le supprime du panier', () => {
    cy.getCookie('token').should('not.exist')

    // Premier produit disponible du catalogue
    cy.get('article', { timeout: 15000 }).should('have.length.greaterThan', 0)
    cy.get('article')
      .filter(':has(button:not(:disabled):contains("Ajouter au panier"))')
      .first()
      .find('h3')
      .invoke('text')
      .then((texte) => {
        const nom = texte.trim()
        // Le bouton favori est hors de l'<article> : on remonte au conteneur de la carte
        const carte = () => cy.contains('article h3', nom).closest('div.relative')

        // Favoris
        carte().find('button[aria-label="Ajouter aux favoris"]').click()
        carte().find('button[aria-label="Retirer des favoris"]').should('be.visible')
        cy.window().should((win) => {
          expect(JSON.parse(win.localStorage.getItem('user_favorites') || '[]')).to.have.length(1)
        })

        // Panier
        carte().contains('button', 'Ajouter au panier').click()
        cy.window().should((win) => {
          const panier = JSON.parse(win.localStorage.getItem('mon_panier') || '[]')
          expect(panier).to.have.length(1)
          expect(panier[0].produit.nom).to.eq(nom)
          expect(panier[0].quantite).to.eq(1)
        })

        // Page panier (rechargement complet : le panier est conservé)
        cy.visit('/panier')
        cy.get('html[data-hydrated="true"]')
        cy.contains("d'article : 1").should('be.visible')
        carte().should('be.visible')

        // Suppression du panier
        carte().contains('button', 'supprimer du panier').click()
        cy.contains("d'article : 0").should('be.visible')
        cy.window().should((win) => {
          expect(JSON.parse(win.localStorage.getItem('mon_panier') || '[]')).to.have.length(0)
        })
      })

    cy.getCookie('token').should('not.exist')
  })
})
