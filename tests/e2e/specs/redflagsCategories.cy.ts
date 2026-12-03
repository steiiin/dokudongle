export {}

const picker = () => cy.get('ion-modal.redflag-scenario-modal:not(.overlay-hidden)')
const categoryDialog = () => cy.get('ion-modal.dd-input-select-chips-modal:not(.overlay-hidden)')
const openPicker = () => cy.contains('ion-button', 'RedFlags hinzufügen').scrollIntoView().click()
const summary = () => picker().find('.dd-input-select-chips__summary')
const pressKey = (key: 'Enter' | ' ') => {
  const params = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: key === 'Enter' ? 13 : 32 }
  cy.then(() => Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchKeyEvent', params: { ...params, type: 'keyDown', text: key === 'Enter' ? '\r' : ' ' },
  }))
  cy.then(() => Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchKeyEvent', params: { ...params, type: 'keyUp' },
  }))
}

for (const mode of ['md', 'ios']) {
  describe(`redflag category filtering (${mode})`, () => {
    it('keeps the picker open after category dismissal and resets categories on reopening', () => {
      cy.viewport(320, 720)
      cy.visit(`/tests/e2e/fixtures/explanationFlavors.html?mode=${mode}`)
      cy.get('#protocol-flavors').contains('ion-chip', 'Behandlung am Ort').click()
      openPicker()
      summary().should('have.text', 'Alle Anzeigen')
      picker().find('ion-searchbar input').type('Synkope')
      picker().find('.dd-input-select-chips').click()
      categoryDialog().find('.dd-input-select-chips__chip').should('have.length.greaterThan', 1)
        .each(chip => expect(chip).to.have.attr('aria-pressed', 'true'))
      categoryDialog().contains('button', /^\s*haut\s*$/).click().should('have.attr', 'aria-pressed', 'true')
      categoryDialog().find('[aria-pressed="true"]').should('have.length', 1)
      categoryDialog().contains('ion-button', 'Übernehmen').click()
      categoryDialog().should('not.exist')
      picker().should('be.visible').and('have.prop', 'isOpen', true)
      picker().find('.dd-input-select-chips').should('be.focused')
      summary().should('have.text', '1 Ausgewählt')
      picker().find('ion-searchbar input').should('have.value', 'Synkope')
      picker().should('contain.text', 'Keine Ergebnisse gefunden')

      picker().contains('ion-button', 'Redflags').click()
      picker().find('.dd-input-select-chips').should('not.exist')
      picker().find('ion-searchbar input').clear().type('Bewusstlosigkeit')
      picker().find('.entry-name').should('contain.text', 'Bewusstlosigkeit')
      picker().contains('ion-button', 'Szenarien').click()
      summary().should('have.text', '1 Ausgewählt')
      picker().find('ion-searchbar input').clear().type('Synkope')
      picker().should('contain.text', 'Keine Ergebnisse gefunden')
      picker().find('.dd-input-select-chips').click()
      categoryDialog().contains('button', /^\s*haut\s*$/).should('have.attr', 'aria-pressed', 'true')
      categoryDialog().contains('button', /^\s*neuro\s*$/).should('have.attr', 'aria-pressed', 'false')
      categoryDialog().shadow().find('ion-backdrop').click({ force: true })
      categoryDialog().should('not.exist')
      picker().should('be.visible').and('have.prop', 'isOpen', true)

      picker().find('ion-button[title="Abbrechen"]').click()
      picker().should('not.exist')
      openPicker()
      summary().should('have.text', 'Alle Anzeigen')
      picker().find('ion-searchbar input').should('have.value', '')
      picker().find('.dd-input-select-chips').click()
      categoryDialog().find('.dd-input-select-chips__chip')
        .each(chip => expect(chip).to.have.attr('aria-pressed', 'true'))
      categoryDialog().contains('ion-button', 'Übernehmen').click()
      picker().find('ion-searchbar input').type('Synkope')
      picker().find('.entry-name').should('contain.text', 'Orthostatische Synkope')
    })

    it('starts with the clicked category and keeps the final selection for mouse, Enter and Space activation', () => {
      cy.viewport(320, 720)
      cy.visit(`/tests/e2e/fixtures/explanationFlavors.html?mode=${mode}`)
      cy.get('#protocol-flavors').contains('ion-chip', 'Behandlung am Ort').click()
      openPicker()
      summary().should('have.text', 'Alle Anzeigen')
      picker().find('ion-searchbar input').should('be.focused')
      picker().find('.dd-input-select-chips').click()
      const finalChip = () => categoryDialog().contains('button', /^\s*neuro\s*$/)
      finalChip().focus()
      pressKey(mode === 'md' ? 'Enter' : ' ')
      categoryDialog().find('[aria-pressed="true"]').should('have.length', 1)
      summary().should('have.text', '1 Ausgewählt')
      finalChip().click().should('have.attr', 'aria-pressed', 'true').and('be.focused')
        .and('not.be.disabled').and('not.have.attr', 'aria-disabled')
      for (const key of ['Enter', ' '] as const) {
        pressKey(key)
        finalChip().should('have.attr', 'aria-pressed', 'true').and('be.focused')
        categoryDialog().find('[aria-pressed="true"]').should('have.length', 1)
      }
      summary().should('have.text', '1 Ausgewählt')
      categoryDialog().contains('button', /^\s*haut\s*$/).focus()
      pressKey('Enter')
      categoryDialog().find('[aria-pressed="true"]').should('have.length', 2)
      summary().should('have.text', '2 Ausgewählt')
      finalChip().click().should('have.attr', 'aria-pressed', 'false')
      categoryDialog().contains('ion-button', 'Übernehmen').click()
      categoryDialog().should('not.exist')
      summary().should('have.text', '1 Ausgewählt')
      picker().should('be.visible').and('have.prop', 'isOpen', true)
      picker().find('ion-searchbar input').type('Synkope')
      picker().should('contain.text', 'Keine Ergebnisse gefunden')
    })
  })
}
