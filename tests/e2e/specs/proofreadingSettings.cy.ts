describe('Textprüfung setup', () => {
  it('persists the keyboard mode through the settings UI and keeps shortcuts available', () => {
    let engineLoads = 0
    cy.intercept('**/proofreading/manifest.json', request => { engineLoads++; request.continue() })
    const toggle = () => cy.get('[data-testid="spellchecker-settings"] ion-toggle')
    const setAppProofreading = (enabled: boolean) => {
      toggle().then(element => {
        if ((element[0] as HTMLIonToggleElement).checked !== enabled) cy.wrap(element).click()
      })
      toggle().should('have.prop', 'checked', enabled).and('have.prop', 'disabled', false)
    }
    cy.visit('/tabs/settings')
    setAppProofreading(false)
    // Startup may already have loaded the worker before the setting was changed.
    // Count only launches made with the persisted system preference.
    cy.then(() => { engineLoads = 0 })
    cy.reload()
    toggle().should('have.prop', 'checked', false)
    cy.visit('/tabs/doku')
    cy.contains('ion-button', 'Situation').then(button => button[0].scrollIntoView({ block: 'center' })).click({ scrollBehavior: false })
    cy.get('textarea.dd-modal-textarea').should('have.attr', 'spellcheck', 'true')
      .and('have.attr', 'autocorrect', 'on').clear().type('lt ').should('have.value', 'laut ')
      .type('Patietn ').should('have.value', 'laut Patietn ')
    cy.then(() => expect(engineLoads).to.equal(0))
    cy.visit('/tabs/settings')
    setAppProofreading(true)
  })
})
