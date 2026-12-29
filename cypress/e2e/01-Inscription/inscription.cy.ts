/// <reference types="cypress" />

const API = 'http://localhost:3001'
const MESSAGE_DOUBLON = 'Cette adresse e-mail est déjà utilisée'
const REGLES_MDP_API =
  'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial, sans espace ni 3 caractères identiques à la suite'

describe('Inscription', () => {
  let user: any

  beforeEach(() => {
    // Objet de la fixture : e-mail = mail de la fixture + nom + prénom + date de l'instant t + @gmail.com
    // => un e-mail unique à chaque lancement
    cy.fixture('utilisateur').then((data) => {
      user = { ...data, mail: `${data.mail}${data.nom}${data.prenom}${Date.now()}@gmail.com`.toLowerCase() }
    })
  })

  // Corps attendu par POST /utilisateur
  const corps = (u: any) => ({
    nom: u.nom,
    prenom: u.prenom,
    mail: u.mail,
    telephone: u.telephone,
    motDePasse: u.motDePasse,
  })

  // ───────────────────────────── Scénarios E2E (formulaire) ─────────────────────────────
  describe('Formulaire', () => {
    beforeEach(() => {
      cy.intercept('POST', '**/utilisateur').as('inscription')
      cy.visit('/inscription')
      cy.get('html[data-hydrated="true"]')
    })

    type Champ = 'nom' | 'prenom' | 'mail' | 'telephone' | 'motDePasse' | 'confirmation' | 'cgu'

    // Remplit le formulaire avec l'utilisateur de la fixture ; "surcharge" remplace des valeurs,
    // "sauf" laisse un champ vide / décoché
    const remplir = (valeurs: Record<string, string> = {}, sauf?: Champ) => {
      const v = { ...user, confirmation: valeurs.motDePasse ?? user.motDePasse, ...valeurs }
      if (sauf !== 'nom') cy.get('#nom').type(v.nom)
      if (sauf !== 'prenom') cy.get('#prenom').type(v.prenom)
      if (sauf !== 'mail') cy.get('#email').type(v.mail)
      if (sauf !== 'telephone') cy.get('#telephone').type(v.telephone)
      if (sauf !== 'motDePasse') cy.get('#motDePasse').type(v.motDePasse)
      if (sauf !== 'confirmation') cy.get('#confirmation').type(v.confirmation)
      if (sauf !== 'cgu') cy.get('#checkCondition').check()
      if (user.newsletter) cy.get('input[name="newsletter"]').check()
    }
    const soumettre = () => cy.get('#submitButton').click()
    const aucuneRequete = () => cy.get('@inscription.all').should('have.length', 0)

    // ── Inscription standard ──
    describe('Inscription standard', () => {
      it('crée un compte avec les données de la fixture', () => {
        remplir()
        soumettre()

        cy.wait('@inscription').then(({ request, response }) => {
          expect(request.body.mail).to.eq(user.mail)
          expect(response!.statusCode).to.eq(201)
          expect(response!.body.role).to.eq('CLIENT_CONNECTE')
          expect(response!.body.mail).to.eq(user.mail)
          expect(response!.body, 'le mot de passe ne doit jamais être renvoyé').not.to.have.property('motDePasse')
        })

        cy.get('#affichageSatus').should('contain.text', 'Votre compte a été créé !')
        cy.get('#affichageSatus a').should('have.attr', 'href', '/connexion')

        // Le formulaire est vidé
        cy.get('#nom').should('have.value', '')
        cy.get('#prenom').should('have.value', '')
        cy.get('#email').should('have.value', '')
        cy.get('#telephone').should('have.value', '')
        cy.get('#motDePasse').should('have.value', '')
        cy.get('#confirmation').should('have.value', '')
        cy.get('#checkCondition').should('not.be.checked')
      })

      it('permet ensuite de se connecter avec le compte créé', () => {
        remplir()
        soumettre()
        cy.wait('@inscription').its('response.statusCode').should('eq', 201)

        cy.request('POST', `${API}/auth/connexion`, { mail: user.mail, motDePasse: user.motDePasse })
          .its('body.accessToken')
          .should('be.a', 'string')
      })
    })

    // ── Champs obligatoires ──
    describe('Champs obligatoires', () => {
      it('bloque la soumission d\'un formulaire vide', () => {
        soumettre()

        aucuneRequete()
        cy.get('#nom:invalid').should('exist')
        cy.get('#prenom:invalid').should('exist')
        cy.get('#email:invalid').should('exist')
        cy.get('#telephone:invalid').should('exist')
        cy.get('#motDePasse:invalid').should('exist')
        cy.get('#confirmation:invalid').should('exist')
        cy.get('#checkCondition:invalid').should('exist')
        cy.get('#affichageSatus').should('not.exist')
      })

      const obligatoires: [string, Champ][] = [
        ['le nom', 'nom'],
        ['le prénom', 'prenom'],
        ["l'e-mail", 'mail'],
        ['le téléphone', 'telephone'],
        ['le mot de passe', 'motDePasse'],
        ['la confirmation du mot de passe', 'confirmation'],
        ['l\'acceptation des conditions générales', 'cgu'],
      ]
      obligatoires.forEach(([libelle, champ]) => {
        it(`bloque la soumission quand ${libelle} est absent`, () => {
          remplir({}, champ)
          soumettre()

          aucuneRequete()
          cy.get('#affichageSatus').should('not.exist')
          cy.get('[role="alert"]').should('not.exist')
        })
      })
    })

    // ── Format de l'e-mail ──
    describe("Format de l'e-mail", () => {
      // (un e-mail avec espace ne peut pas être saisi : le champ type="email" l'ignore)
      const invalides = ['pas-un-email', 'jean@domaine', 'jean@@domaine.fr', 'jean@domaine.']
      invalides.forEach((mail) => {
        it(`refuse l'e-mail « ${mail} »`, () => {
          remplir({ mail })

          cy.get('#email-erreur').should('contain.text', 'Saisissez une adresse e-mail valide')
          cy.get('#email').should('have.attr', 'aria-invalid', 'true')

          soumettre()
          aucuneRequete()
          cy.get('#affichageSatus').should('not.exist')
        })
      })

      it("retire l'erreur quand l'e-mail est corrigé", () => {
        cy.get('#email').type('pas-un-email')
        cy.get('#email-erreur').should('be.visible')

        cy.get('#email').clear().type(user.mail)
        cy.get('#email-erreur').should('not.exist')
        cy.get('#email').should('not.have.attr', 'aria-invalid')
      })
    })

    // ── Règles de mot de passe ──
    describe('Règles de mot de passe', () => {
      // [règle non respectée, mot de passe, position de la règle dans la liste #motDePasse-aide]
      const regles: [string, string, number][] = [
        ['moins de 12 caractères', 'Cypress#T26', 0],
        ['aucune minuscule', 'CYPRESS#TEST2026', 1],
        ['aucune majuscule', 'cypress#test2026', 2],
        ['aucun chiffre', 'Cypress#TestAbcd', 3],
        ['aucun caractère spécial', 'CypressTest2026a', 4],
        ['3 caractères identiques à la suite', 'Cypress#Teeest2026', 5],
        ['un espace', 'Cypress #Test2026', 6],
      ]
      regles.forEach(([libelle, motDePasse, position]) => {
        it(`refuse un mot de passe avec ${libelle}`, () => {
          remplir({ motDePasse })

          // Seule la règle non respectée passe en rouge
          cy.get('#motDePasse-aide li').eq(position).should('have.class', 'text-red-600')
          cy.get('#motDePasse-aide li.text-red-600').should('have.length', 1)

          soumettre()
          aucuneRequete()
          cy.get('#affichageSatus').should('not.exist')
        })
      })

      it('affiche toutes les règles en neutre pour un mot de passe valide', () => {
        cy.get('#motDePasse').type('abc')
        cy.get('#motDePasse-aide li.text-red-600').should('have.length.greaterThan', 0)

        cy.get('#motDePasse').clear().type(user.motDePasse)
        cy.get('#motDePasse-aide li.text-red-600').should('not.exist')
      })

      it('refuse une confirmation différente du mot de passe', () => {
        remplir({ confirmation: `${user.motDePasse}x` })

        cy.contains('les deux mots de passe doivent être identiques').should('be.visible')
        soumettre()
        aucuneRequete()
      })
    })

    // ── Compte déjà existant ──
    describe('Compte déjà existant', () => {
      beforeEach(() => {
        cy.request('POST', `${API}/utilisateur`, corps(user)) // le compte existe déjà
      })

      it("refuse l'inscription avec un e-mail déjà utilisé", () => {
        remplir()
        soumettre()

        cy.wait('@inscription').its('response.statusCode').should('eq', 409)
        cy.get('[role="alert"]').should('contain.text', MESSAGE_DOUBLON)
        cy.get('#affichageSatus').should('not.exist')
        cy.get('#email').should('have.value', user.mail) // le formulaire n'est pas vidé
      })

      it("refuse aussi le même e-mail écrit avec une autre casse", () => {
        remplir({ mail: user.mail.toUpperCase() })
        soumettre()

        cy.wait('@inscription').its('response.statusCode').should('eq', 409)
        cy.get('[role="alert"]').should('contain.text', MESSAGE_DOUBLON)
      })
    })
  })

  // ───────────────────────────── Scénarios API (POST /utilisateur) ─────────────────────────────
  describe('API POST /utilisateur', () => {
    const inscription = (body: object) =>
      cy.request({ method: 'POST', url: `${API}/utilisateur`, body, failOnStatusCode: false })

    it('Inscription standard : 201, rôle CLIENT_CONNECTE, sans mot de passe dans la réponse', () => {
      inscription(corps(user)).then((reponse) => {
        expect(reponse.status).to.eq(201)
        expect(reponse.body.role).to.eq('CLIENT_CONNECTE')
        expect(reponse.body.mail).to.eq(user.mail)
        expect(reponse.body).to.have.property('idUtilisateur')
        expect(reponse.body).not.to.have.property('motDePasse')
      })
    })

    it('Champs obligatoires : 400 quand le corps est vide', () => {
      inscription({}).then((reponse) => {
        expect(reponse.status).to.eq(400)
        expect(reponse.body.message).to.include('Le nom est requis')
        expect(reponse.body.message).to.include('Le prenom est requis')
        expect(reponse.body.message).to.include('le mail est requis')
        expect(reponse.body.message).to.include('Le téléphone est requis')
      })
    })

    it('Champs obligatoires : 400 quand un seul champ manque (nom, puis téléphone)', () => {
      const { nom, ...sansNom } = corps(user)
      inscription(sansNom).then((reponse) => {
        expect(reponse.status).to.eq(400)
        expect(reponse.body.message).to.include('Le nom est requis')
      })

      const { telephone, ...sansTelephone } = corps(user)
      inscription(sansTelephone).then((reponse) => {
        expect(reponse.status).to.eq(400)
        expect(reponse.body.message).to.include('Le téléphone est requis')
      })
    })

    it("Format de l'e-mail : 400 pour un e-mail invalide", () => {
      ;['pas-un-email', 'jean@domaine', 'jean@@domaine.fr'].forEach((mail) => {
        inscription({ ...corps(user), mail }).then((reponse) => {
          expect(reponse.status, mail).to.eq(400)
          expect(reponse.body.message).to.include('le mail est invalide')
        })
      })
    })

    it('Règles de mot de passe : 400 pour chaque règle non respectée', () => {
      const faibles = [
        'Cypress#T26', // moins de 12 caractères
        'CYPRESS#TEST2026', // aucune minuscule
        'cypress#test2026', // aucune majuscule
        'Cypress#TestAbcd', // aucun chiffre
        'CypressTest2026a', // aucun caractère spécial
        'Cypress#Teeest2026', // 3 caractères identiques à la suite
        'Cypress #Test2026', // espace
      ]
      faibles.forEach((motDePasse) => {
        inscription({ ...corps(user), motDePasse }).then((reponse) => {
          expect(reponse.status, motDePasse).to.eq(400)
          expect(reponse.body.message).to.include(REGLES_MDP_API)
        })
      })

      inscription({ ...corps(user), motDePasse: 'Cypress#T26' }).then((reponse) => {
        expect(reponse.body.message).to.include('Le mot de passe doit contenir au moins 12 caractères')
      })
    })

    it('Compte déjà existant : 409 au 2e envoi, même avec une autre casse', () => {
      inscription(corps(user)).its('status').should('eq', 201)

      inscription(corps(user)).then((reponse) => {
        expect(reponse.status).to.eq(409)
        expect(reponse.body.message).to.eq('Cet email est déjà utilisé')
      })
      inscription({ ...corps(user), mail: user.mail.toUpperCase() }).its('status').should('eq', 409)
    })
  })
})
