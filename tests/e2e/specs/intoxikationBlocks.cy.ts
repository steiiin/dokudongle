export {}

const clickVisible = (selector: string, text: string) => cy.contains(selector, text)
  .then($element => $element[0].scrollIntoView({ block: 'center' }))
  .click({ scrollBehavior: false })

describe('Intoxication documentation on mobile', () => {
  for (const [basis, expected] of [
    ['Konsum bestätigt', 'Intox: Test positiv (Alk.); Konsum bestätigt (Cann.).'],
    ['Test positiv', 'Alkohol+Cannabis: Test positiv.'],
  ]) {
    it(`renders positive alcohol tests with cannabis basis ${basis} in one line`, () => {
      cy.viewport(375, 812)
      cy.visit('/tabs/doku')
      clickVisible('[data-examination="intoxication"] .activate-examination', 'Intoxikation möglich?')
      clickVisible('ion-modal:visible ion-chip', 'Alkohol')
      clickVisible('ion-modal:visible ion-chip', 'Cannabis')
      cy.get('ion-modal:visible ion-select').first().click()
      clickVisible('ion-popover:visible ion-item', 'Test positiv')
      cy.get('ion-modal:visible ion-select').last().scrollIntoView().click()
      clickVisible('ion-popover:visible ion-item', basis)
      cy.get('ion-modal:visible ion-button[title="Zurück"]').click()
      clickVisible('ion-tab-button', 'Vorschau')
      cy.get('textarea:visible').invoke('val').should(value => {
        const text = String(value)
        const dLine = text.split('\n').find(line => line.startsWith('D:'))!
        expect(dLine).to.contain('Alkohol+Cannabis')
        expect(dLine).not.to.contain('Test positiv')
        expect(dLine).not.to.contain('Konsum bestätigt')
        expect(text).to.contain(expected)
      })
    })
  }

  it('edits free text, focuses each selected substance and retains details when reopened', () => {
    cy.viewport(375, 812)
    cy.visit('/tabs/doku')
    clickVisible('[data-examination="intoxication"] .activate-examination', 'Intoxikation möglich?')
    clickVisible('ion-modal:visible ion-chip', 'Alkohol')
    cy.contains('ion-modal:visible ion-input', 'Verdachtshinweise').find('input')
      .should('be.focused').type('Alkoholgeruch, Leere Flaschen')
    clickVisible('ion-modal:visible ion-chip', 'Cannabis')
    cy.get('ion-modal:visible ion-input input').last().should('be.focused').type('Eigener Hinweis')
    cy.get('ion-modal:visible .dd-input-select-chips').should('not.exist')
    cy.get('ion-modal:visible ion-select').last().scrollIntoView().click()
    clickVisible('ion-popover:visible ion-item', 'Konsum bestätigt')
    cy.get('ion-popover.select-popover').should('not.exist')
    cy.contains('ion-modal:visible ion-input', 'Menge').find('input').should('be.focused').type('ein Joint')
    cy.get('ion-modal:visible ion-select').last().scrollIntoView().click()
    clickVisible('ion-popover:visible ion-item', 'Verdacht')
    cy.get('ion-popover.select-popover').should('not.exist')
    cy.get('ion-modal:visible ion-input input').last().should('be.focused').and('have.value', '')
    cy.get('ion-modal:visible ion-button[title="Zurück"]').click()
    cy.get('[data-examination="intoxication"]').should('contain.text', 'Vd. Alkohol+Cannabis')
    clickVisible('[data-examination="intoxication"] ion-item', 'Intoxikation möglich?')
    cy.get('ion-modal:visible ion-input input').first().should('have.value', 'Alkoholgeruch, Leere Flaschen')
    cy.get('ion-modal:visible ion-button[title="Zurück"]').click()
    clickVisible('ion-tab-button', 'Vorschau')
    cy.get('textarea:visible').invoke('val').should(value => {
      const text = String(value)
      const dLine = text.split('\n').find(line => line.startsWith('D:'))!
      expect(dLine).to.contain('Vd. Alkohol+Cannabis')
      expect(dLine).not.to.contain('Leere Flaschen')
      expect(text).to.contain('Alkohol: Alkoholgeruch, Leere Flaschen.')
      expect(text).not.to.contain('Cannabis:')
    })
  })

  it('focuses an alcohol test result and inserts or replaces its unit', () => {
    cy.viewport(375, 812)
    cy.visit('/tabs/doku')
    clickVisible('[data-examination="intoxication"] .activate-examination', 'Intoxikation möglich?')
    clickVisible('ion-modal:visible ion-chip', 'Alkohol')
    cy.get('ion-modal:visible ion-select').click()
    clickVisible('ion-popover:visible ion-item', 'Test positiv')
    cy.get('ion-popover.select-popover').should('not.exist')
    const result = () => cy.contains('ion-modal:visible ion-input', 'Testergebnis').find('input')
    result().should('be.focused').type('1,2')
    clickVisible('ion-modal:visible ion-chip', 'mg/dl')
    result().should('have.value', '1,2 mg/dl').and('be.focused')
    clickVisible('ion-modal:visible ion-chip', 'Promille')
    result().should('have.value', '1,2 Promille')
    clickVisible('ion-modal:visible ion-chip', 'Promille')
    result().should('have.value', '1,2 Promille')
    cy.viewport(375, 480)
    cy.contains('ion-modal:visible ion-chip', 'Promille').scrollIntoView().should('be.visible')
    cy.get('ion-modal:visible ion-button[title="Zurück"]').click()
    clickVisible('[data-examination="intoxication"] ion-item', 'Intoxikation möglich?')
    result().should('have.value', '1,2 Promille')
    cy.get('ion-modal:visible ion-button[title="Zurück"]').click()
    clickVisible('ion-tab-button', 'Vorschau')
    cy.get('textarea:visible').invoke('val').should(value => {
      const text = String(value)
      expect(text).to.contain('Alkohol: Test positiv, 1,2 Promille.')
      expect(text.split('\n').find(line => line.startsWith('D:'))).not.to.contain('Promille')
    })
  })
})
