describe('template spec', () => {
  let user
  let emailUnique
  beforeEach(()=>{
    cy.visit('/inscription')
    cy.get('html[data-hydrated="true"]')
  })

  it('inscrit un nouvelle untilisaeur avec les données de la fixture',()=>{
    cy.fixture('users-fixtures.json').then((data)=>{
      user = data.user[0]
      emailUnique = `${Date.now()}-${user.mail}`
      cy.get('#nom').type(user.nom)
      cy.get('#prenom').type(user.prenom)
      cy.get('#email').type(emailUnique)
      cy.get('#telephone').type(user.telephone)
      cy.get('#motDePasse').type(user.password)
      cy.get('#confirmation').type(user.password)
      cy.get('#checkCondition').click()
      cy.get('#submitButton').click()
      cy.get('#affichageSatus').should('have.text', 'Votre compte a été créé ! Se connecter')
      
      

    })
  })
  
 
})