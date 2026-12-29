describe('explicit proofreading in descriptive fields', () => {
  const input = () => cy.get<HTMLInputElement>('ion-input input')
  const visit = (field: string, system = false) => {
    cy.visit(`/tests/e2e/fixtures/proofreading.html?popover&field=${field}${system ? '&system' : ''}`)
    if (field === 'optional') cy.get('ion-toggle').click()
    input().should('be.visible').focus()
  }

  for (const field of ['optional', 'chips']) {
    it(`corrects ${field} text without a dictionary, preserves focus and supports undo`, () => {
      visit(field)
      cy.get('.dd-proofreading-mark').should('exist')
      input().trigger('keydown', { key: 'p', altKey: true })
      cy.get('.dd-proofreading-popover').should('be.visible').contains('ion-chip', 'Vorschlag 01').click()
      input().should('have.value', 'Vorschlag 01').and('have.focus')
      cy.get('#field-value').should('have.text', field === 'chips' ? 'Bekannt|Vorschlag 01' : 'Vorschlag 01')
      if (field === 'optional') cy.get('#field-active').should('have.text', 'true')
      input().type('{ctrl}z').should('have.value', 'Testfehler').and('have.focus')
      cy.get('#field-value').should('have.text', field === 'chips' ? 'Bekannt|Testfehler' : 'Testfehler')
      if (field === 'optional') cy.get('#field-active').should('have.text', 'true')
    })

    it(`uses native correction for ${field} in system mode and catches up in app mode`, () => {
      visit(field, true)
      input().should('have.attr', 'spellcheck', 'true').and('have.attr', 'autocorrect', 'on')
      cy.get('.dd-proofreading-tools').should('not.exist')
      cy.get('.dd-proofreading-mark').should('not.exist')
      cy.get('#app-mode').click()
      input().focus().should('have.value', 'Testfehler').and('have.attr', 'spellcheck', 'false')
      cy.get('.dd-proofreading-mark').should('exist')
    })
  }
})
