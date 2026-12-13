export {}

const row = (name: string) => cy.get(`[data-examination="symptom-spine-${name}"]`)
const activate = (name: string) => row(name).find('.activate-examination').scrollIntoView().click()
const deactivate = (name: string) => row(name).find('ion-toggle').scrollIntoView().click()
const selections = () => {
  cy.contains('.stu-spine ion-select', 'Immobilisierung').scrollIntoView().should('be.visible')
  cy.contains('.stu-spine ion-select', 'Extraktion').scrollIntoView().should('be.visible')
}

describe('Spine criterion priorities on mobile', () => {
  beforeEach(() => {
    cy.viewport(375, 812)
    cy.visit('/tests/e2e/fixtures/examination.html?all&trauma&symptoms')
  })

  for (const criterion of ['severe-injury', 'pain']) {
    it(`shows immobilization and extrication with ${criterion} even without a yellow criterion`, () => {
      cy.get('.stu-spine ion-select').should('not.exist')
      activate(criterion)
      row(criterion).find('ion-toggle').should('have.prop', 'checked', true)
      selections()
      cy.contains('.stu-spine ion-select', 'Immobilisierung').scrollIntoView().click()
      cy.contains('ion-popover:visible ion-item', 'VM+Headblock').click()
      cy.contains('.stu-spine ion-select', 'Extraktion').scrollIntoView().click()
      cy.contains('ion-popover:visible ion-item', 'Achsengerechte Umlagerung').click()
      deactivate(criterion)
      cy.get('.stu-spine ion-select').should('not.exist')
      activate('fall')
      cy.contains('.stu-spine ion-select', 'Immobilisierung').should('contain.text', 'VM+Headblock')
      cy.contains('.stu-spine ion-select', 'Extraktion').should('contain.text', 'Achsengerechte Umlagerung')
    })
  }

  it('resets each lower criterion when moving up the priority order and keeps it off afterwards', () => {
    const order = ['thoracoabdominal', 'supraclavicular', 'fall', 'pain', 'severe-injury']
    for (const [index, criterion] of order.entries()) {
      activate(criterion)
      row(criterion).find('ion-toggle').should('have.prop', 'checked', true)
      for (const lower of order.slice(0, index)) row(lower).should('not.exist')
      selections()
    }
    cy.get('.stu-spine').then($card => $card[0].scrollIntoView({ block: 'center' }))
    cy.screenshot('spine-priority-severe', { capture: 'viewport' })
    deactivate('severe-injury')
    for (const criterion of order) {
      row(criterion).should('have.attr', 'data-assessed', 'false').find('.activate-examination').should('exist')
      row(criterion).find('ion-toggle').should('not.exist')
    }
    cy.get('.stu-spine ion-select').should('not.exist')
  })

  it('clears a previously selected fall when neck STU activates the pain criterion', () => {
    activate('fall')
    cy.get('[data-stu-region="neck"] > ion-item').scrollIntoView().click()
    cy.get('ion-modal:visible #stu-neck-tenderness ion-toggle').should('be.visible').click()
    let dismissed: Promise<void>
    cy.document().then(document => {
      dismissed = new Promise(resolve => document.addEventListener('ionModalDidDismiss', () => resolve(), { once: true }))
    })
    cy.get('ion-modal:visible ion-button[title="Zurück"]').click()
    cy.then(() => dismissed)
    cy.get('ion-modal:visible').should('not.exist')
    row('pain').find('ion-toggle').should('have.prop', 'checked', true)
    row('fall').should('not.exist')
    cy.get('.stu-spine').then($card => $card[0].scrollIntoView({ block: 'center' }))
    selections()
    deactivate('pain')
    row('fall').should('have.attr', 'data-assessed', 'false')
    cy.get('.stu-spine ion-select').should('not.exist')
  })
})
