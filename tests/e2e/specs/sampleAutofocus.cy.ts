export {}

const choose = (label: string, value: string) => {
  if (label === 'Medikamente') cy.get('.card-sample ion-select').click()
  else cy.contains('ion-select', label).click()
  cy.get('ion-popover:visible').contains('ion-radio', value).click()
  cy.get('ion-popover.select-popover').should('not.exist')
}
const modal = () => cy.get('ion-modal:visible')
const name = () => modal().find('ion-input input').first()

for (const mode of ['md', 'ios']) {
  describe(`SAMPLE autofocus (${mode})`, () => {
    beforeEach(() => {
      cy.viewport(390, 844)
      cy.visit(`/tests/e2e/fixtures/sampleAutofocus.html?mode=${mode}`)
    })

    it('focuses everyday medication and both allergy categories after closing the selection', () => {
      choose('Medikamente', 'Alltagsmedikation')
      cy.get('.card-sample ion-input input').should('be.focused').type('Pille')
      choose('Medikamente', 'Keine')
      cy.get('.card-sample ion-input').should('not.exist')
      choose('Medikamente', 'Alltagsmedikation')
      cy.get('.card-sample ion-input input').should('be.focused').and('have.value', '')
      for (const category of ['Nicht-Medikamentös', 'Klinisch-Relevant']) {
        choose('Allergien', category)
        cy.get('.sample-allergies ion-input input').should('be.focused').type('Beispiel')
      }
      choose('Allergien', 'Keine')
      cy.get('.sample-allergies ion-input').should('not.exist')
    })

    it('focuses new medication names and custom times, preserves existing entries and supports cancelling', () => {
      choose('Medikamente', 'Dauermedikation')
      cy.contains('ion-toggle', 'MedPlan vorhanden?').click()
      cy.contains('ion-button', 'Exakte Angabe').click()
      name().should('be.focused').type('Testmedikament')
      modal().contains('ion-toggle', 'Regelmäßige Einnahme?').click()
      modal().find('ion-input input').last().should('be.focused').type('2x/Monat')
      modal().contains('ion-button', 'Hinzufügen').click()
      modal().should('not.exist')
      cy.get('.dd-med-input').contains('ion-item', 'Testmedikament').click()
      name().should('have.value', 'Testmedikament').and('not.be.focused')
      modal().find('ion-input input').last().should('have.value', '2x/Monat').and('not.be.focused')
      modal().find('ion-header ion-button').first().click()
      modal().should('not.exist')
      for (const button of ['Ungefähr', 'Exakte Angabe', 'Ungefähr']) {
        cy.contains('ion-button', button).click()
        name().should('be.focused').and('have.value', '')
        modal().find('ion-header ion-button').first().click()
        modal().should('not.exist')
      }
      cy.get('.dd-med-input ion-item').should('have.length', 1)
    })
  })
}
