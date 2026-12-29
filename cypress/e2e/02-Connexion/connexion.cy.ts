/// <reference types="cypress" />

const API = 'http://localhost:3001'
const MESSAGE_IDENTIFIANTS_INVALIDES = 'Certaines informations de connexion sont invalides.'

describe('Auth - Connexion', () => {
  let user: any

  before(() => {
    // Objet de la fixture : e-mail = mail de la fixture + nom + prénom + date de l'instant t + @gmail.com
    // => un e-mail unique à chaque lancement
    cy.fixture('utilisateur').then((data) => {
      user = { ...data, mail: `${data.mail}${data.nom}${data.prenom}${Date.now()}@gmail.com`.toLowerCase() }

      // Le compte à connecter est créé via l'API
      cy.request('POST', `${API}/utilisateur`, {
        nom: user.nom,
        prenom: user.prenom,
        mail: user.mail,
        telephone: user.telephone,
        motDePasse: user.motDePasse,
      })
    })
  })

  // ───────────────────────────── Scénarios E2E (formulaire) ─────────────────────────────
  describe('Formulaire de connexion', () => {
    beforeEach(() => {
      cy.intercept('POST', '**/auth/connexion').as('connexion')
      cy.visit('/connexion')
      cy.get('html[data-hydrated="true"]')
    })

    const soumettre = () => cy.get('form button[type="submit"]').click()

    it('SDO-TEST-1 - Se connecter', () => {
      cy.get('#email').type(user.mail)
      cy.get('#motDePasse').type(user.motDePasse)
      soumettre()

      cy.wait('@connexion').its('response.statusCode').should('be.oneOf', [200, 201])
      cy.location('pathname').should('match', /^\/acceuil$/i)
      cy.getCookie('token').should('exist')
    })

    it('SDO-TEST-41 - Se connecter avec des identifiants inconnus', () => {
      cy.get('#email').type(`inconnu.${Date.now()}@gmail.com`)
      cy.get('#motDePasse').type(user.motDePasse)
      soumettre()

      cy.wait('@connexion').its('response.statusCode').should('eq', 401)
      cy.get('#affichageSatus').should('contain.text', MESSAGE_IDENTIFIANTS_INVALIDES)
      cy.location('pathname').should('match', /^\/connexion$/i)
      cy.getCookie('token').should('not.exist')
    })

    it('SDO-TEST-43 - Se connecter avec un champ absent (le bouton reste désactivé)', () => {
      // E-mail renseigné, mot de passe absent
      cy.get('#email').type(user.mail)
      cy.get('form button[type="submit"]').should('be.disabled')

      // Mot de passe renseigné, e-mail absent
      cy.get('#email').clear()
      cy.get('#motDePasse').type(user.motDePasse)
      cy.get('form button[type="submit"]').should('be.disabled')

      // Aucune requête n'est partie vers l'API
      cy.get('@connexion.all').should('have.length', 0)
      cy.getCookie('token').should('not.exist')
    })

    it('SDO-TEST-45 - Identifiants invalides (mauvais mot de passe)', () => {
      cy.get('#email').type(user.mail)
      cy.get('#motDePasse').type(`${user.motDePasse}-faux`)
      soumettre()

      cy.wait('@connexion').its('response.statusCode').should('eq', 401)
      cy.get('#affichageSatus').should('contain.text', MESSAGE_IDENTIFIANTS_INVALIDES)
      cy.location('pathname').should('match', /^\/connexion$/i)
      cy.getCookie('token').should('not.exist')
    })

    it('SDO-TEST-46 - Champs vides', () => {
      cy.get('#email').should('have.value', '')
      cy.get('#motDePasse').should('have.value', '')
      cy.get('form button[type="submit"]').should('be.disabled')

      // Un e-mail mal formé avec un mot de passe ne débloque pas le bouton non plus
      cy.get('#email').type('pas-un-email')
      cy.get('#motDePasse').type(user.motDePasse)
      cy.get('form button[type="submit"]').should('be.disabled')
      cy.contains('email invalide').should('be.visible')

      cy.get('@connexion.all').should('have.length', 0)
      cy.getCookie('token').should('not.exist')
    })

    it("SDO-TEST-48 - Sensibilité à la casse : l'e-mail est insensible à la casse", () => {
      cy.get('#email').type(user.mail.toUpperCase())
      cy.get('#motDePasse').type(user.motDePasse)
      soumettre()

      cy.wait('@connexion').its('response.statusCode').should('be.oneOf', [200, 201])
      cy.location('pathname').should('match', /^\/acceuil$/i)
      cy.getCookie('token').should('exist')
    })

    it('SDO-TEST-48 - Sensibilité à la casse : le mot de passe est sensible à la casse', () => {
      // "Cypress#Test2026" -> "cYPRESS#tEST2026"
      const motDePasseInverse = user.motDePasse
        .split('')
        .map((c: string) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
        .join('')

      cy.get('#email').type(user.mail)
      cy.get('#motDePasse').type(motDePasseInverse)
      soumettre()

      cy.wait('@connexion').its('response.statusCode').should('eq', 401)
      cy.get('#affichageSatus').should('contain.text', MESSAGE_IDENTIFIANTS_INVALIDES)
      cy.getCookie('token').should('not.exist')
    })
  })

  // ───────────────────────────── Scénarios API (POST /auth/connexion) ─────────────────────────────
  describe('API POST /auth/connexion', () => {
    const connexion = (body: object) =>
      cy.request({ method: 'POST', url: `${API}/auth/connexion`, body, failOnStatusCode: false })

    it('SDO-TEST-43 - Champ absent : refus 400 (mot de passe absent, puis e-mail absent)', () => {
      connexion({ mail: user.mail }).then((reponse) => {
        expect(reponse.status).to.eq(400)
        expect(reponse.body.message).to.include('Le mot de passe est obligatoire.')
      })
      connexion({ motDePasse: user.motDePasse }).then((reponse) => {
        expect(reponse.status).to.eq(400)
        expect(reponse.body.message).to.include("L'adresse e-mail est obligatoire.")
      })
    })

    it('SDO-TEST-44 - Recevoir un token JWT valide à la connexion', () => {
      connexion({ mail: user.mail, motDePasse: user.motDePasse }).then((reponse) => {
        expect(reponse.status).to.be.oneOf([200, 201])

        const token: string = reponse.body.accessToken
        expect(token, 'forme du JWT : en-tête.charge.signature').to.match(/^[\w-]+\.[\w-]+\.[\w-]+$/)

        // Seuls l'en-tête et la charge sont du JSON (la 3e partie, la signature, est binaire)
        const [enTete, charge] = token
          .split('.')
          .slice(0, 2)
          .map((partie) => JSON.parse(atob(partie.replace(/-/g, '+').replace(/_/g, '/'))))
        expect(enTete.alg).to.eq('HS256')
        expect(charge.sub, "identifiant de l'utilisateur").to.be.a('string').and.not.be.empty
        expect(charge.role).to.eq('CLIENT_CONNECTE')
        expect(charge.exp, 'le token expire dans le futur').to.be.greaterThan(Math.floor(Date.now() / 1000))
        expect(charge.exp).to.be.greaterThan(charge.iat)
      })
    })

    it('SDO-TEST-45 - Identifiants invalides : 401 sans token', () => {
      connexion({ mail: user.mail, motDePasse: `${user.motDePasse}-faux` }).then((reponse) => {
        expect(reponse.status).to.eq(401)
        expect(reponse.body.message).to.eq('Identifiants invalides')
        expect(reponse.body).not.to.have.property('accessToken')
      })
    })

    it('SDO-TEST-46 - Champs vides : refus 400', () => {
      connexion({ mail: '', motDePasse: '' }).then((reponse) => {
        expect(reponse.status).to.eq(400)
        expect(reponse.body.message).to.include("L'adresse e-mail est obligatoire.")
        expect(reponse.body.message).to.include('Le mot de passe est obligatoire.')
      })
    })

    it('SDO-TEST-48 - Sensibilité à la casse : e-mail insensible, mot de passe sensible', () => {
      connexion({ mail: user.mail.toUpperCase(), motDePasse: user.motDePasse }).then((reponse) => {
        expect(reponse.status).to.be.oneOf([200, 201])
        expect(reponse.body).to.have.property('accessToken')
      })
      connexion({ mail: user.mail, motDePasse: user.motDePasse.toLowerCase() }).then((reponse) => {
        expect(reponse.status).to.eq(401)
      })
    })
  })
})
