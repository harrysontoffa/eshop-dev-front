/// <reference types="cypress" />

const API = 'http://localhost:3001'

// Pré-requis : le catalogue contient au moins un produit en stock.
describe('Parcours AVEC connexion : favoris et panier', () => {
  let user: any

  before(() => {
    // Objet de la fixture : e-mail = mail de la fixture + nom + prénom + date de l'instant t + @gmail.com
    // => un e-mail unique à chaque lancement
    cy.fixture('utilisateur').then((data) => {
      user = { ...data, mail: `${data.mail}${data.nom}${data.prenom}${Date.now()}@gmail.com`.toLowerCase() }

      cy.request('POST', `${API}/utilisateur`, {
        nom: user.nom,
        prenom: user.prenom,
        mail: user.mail,
        telephone: user.telephone,
        motDePasse: user.motDePasse,
      })
    })
  })

  beforeEach(() => {
    // Connexion par le formulaire
    cy.visit('/connexion')
    cy.get('html[data-hydrated="true"]')
    cy.get('#email').type(user.mail)
    cy.get('#motDePasse').type(user.motDePasse)
    cy.get('form button[type="submit"]').click()
    cy.location('pathname').should('match', /^\/acceuil$/i)
    cy.getCookie('token').should('exist')
  })

  it('ajoute un produit aux favoris puis au panier, puis se déconnecte', () => {
    // Navigation par le menu
    cy.contains('.navbar li', 'Catalogue').click()
    cy.location('pathname').should('match', /^\/catalogue$/i)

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
        })

        // Page panier : toujours connecté après le rechargement
        cy.visit('/panier')
        cy.get('html[data-hydrated="true"]')
        cy.getCookie('token').should('exist')
        cy.contains("d'article : 1").should('be.visible')
        carte().should('be.visible')

        // Suppression du panier
        carte().contains('button', 'supprimer du panier').click()
        cy.contains("d'article : 0").should('be.visible')
      })

    // Déconnexion
    cy.contains('button', 'Deconnexion').click()
    cy.location('pathname').should('match', /^\/connexion$/i)
    cy.getCookie('token').should('not.exist')
  })
})
