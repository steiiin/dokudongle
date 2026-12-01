describe('Textprüfung setup', () => {
  it('persists the keyboard mode through the settings UI and keeps shortcuts available', () => {
    let engineLoads = 0
    cy.intercept('**/proofreading/manifest.json', request => { engineLoads++; request.continue() })
    const select = () => cy.get('[data-testid="spellchecker-settings"] ion-select')
    const choose = (label: string) => {
      select().click()
      cy.contains('ion-alert button', label).click()
      cy.contains('ion-alert button', /^OK$/).click()
      cy.get('ion-alert').should('not.exist')
    }
    cy.visit('/tabs/settings')
    choose('Betriebssystem / Tastatur')
    cy.contains('ion-note', 'Verwendet die Korrekturfunktionen deiner Tastatur.').should('be.visible')
    cy.reload()
    select().should('have.prop', 'value', 'system')
    cy.visit('/tabs/doku')
    cy.contains('ion-button', 'Situation').then(button => button[0].scrollIntoView({ block: 'center' })).click({ scrollBehavior: false })
    cy.get('textarea.dd-modal-textarea').should('have.attr', 'spellcheck', 'true')
      .and('have.attr', 'autocorrect', 'on').clear().type('lt Patietn ').should('have.value', 'laut Patietn ')
    cy.then(() => expect(engineLoads).to.equal(0))
    cy.visit('/tabs/settings')
    choose('App: Deutsch mit medizinischem Wörterbuch')
    select().should('have.prop', 'value', 'app')
    cy.contains('ion-note', 'Verwendet die Korrekturfunktionen deiner Tastatur.').should('not.exist')
  })
})
