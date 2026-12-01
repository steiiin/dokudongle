const fixture = '/tests/e2e/fixtures/proofreading.html'
const input = () => cy.get<HTMLInputElement>('ion-input input')

describe('Local medical proofreading', () => {
  it('keeps inputs and shortcuts available while starting, then corrects and supports undo', () => {
    cy.visit(fixture)
    cy.get('#engine-status').should('have.text', 'idle')
    input().should('not.have.attr', 'readonly')
    input().type('lt ').should('have.value', 'laut ')
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    input().clear().type('Der Patietn ist wach.').should('have.value', 'Der Patient ist wach.')
    input().type('{ctrl}z').should('contain.value', 'Patietn')
  })

  it('marks ambiguity, opens suggestions by keyboard, retains focus and accepts a suggestion', () => {
    cy.visit(fixture)
    input().focus()
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    input().type('krankehaus ').should('have.value', 'krankehaus ')
    cy.get('.dd-proofreading-mark').should('exist')
    input().trigger('keydown', { key: 'p', altKey: true })
    cy.get('[role=dialog]').should('be.visible').contains('button', 'Krankenhaus').click()
    input().should('have.value', 'Krankenhaus ').and('have.focus')
  })

  it('never initializes the engine in system mode and still expands shortcuts', () => {
    cy.visit(fixture + '?system')
    input().should('have.attr', 'spellcheck', 'true')
    input().should('have.attr', 'autocorrect', 'on')
    input().type('lt Patietn ').should('have.value', 'laut Patietn ')
    cy.get('#engine-status').should('have.text', 'idle')
    cy.get('.dd-proofreading-mark').should('not.exist')
    cy.get('#app-mode').click()
    input().focus()
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    // Blur trims existing whitespace; opening text only marks it.
    input().should('have.value', 'laut Patietn')
    cy.get('#system').click()
    cy.get('#engine-status').should('have.text', 'idle')
    cy.get('.dd-proofreading-mark').should('not.exist')
  })

  it('keeps textarea shortcuts usable when the worker cannot load', () => {
    cy.intercept('**/proofreading/manifest.json', { statusCode: 503 })
    cy.visit(fixture)
    cy.contains('ion-button', 'Notizen').click()
    cy.get('textarea.dd-modal-textarea').should('not.have.attr', 'readonly')
    cy.get('textarea.dd-modal-textarea').type('lt ').should('have.value', 'laut ')
    cy.contains('button', 'Textprüfung erneut laden').should('be.visible')
  })

  it('aligns textarea marks after scrolling and resizing and opens them by tapping', () => {
    cy.viewport(375, 640)
    cy.visit(fixture)
    cy.contains('ion-button', 'Notizen').click()
    const editor = () => cy.get<HTMLTextAreaElement>('textarea.dd-modal-textarea')
    editor().should('be.visible').focus()
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    cy.then(() => Cypress.automation('remote:debugger:protocol', {
      command: 'Input.insertText', params: { text: '12345\n'.repeat(40) + 'krankehaus ' },
    }))
    editor().should('contain.value', 'krankehaus ')
    cy.get('.dd-proofreading-mark').should('exist')
    cy.viewport(375, 480)
    editor().should(element => { expect(element[0].scrollTop).to.be.greaterThan(0) })
    cy.get('.dd-proofreading-mark').first().should(element => {
      const bounds = element[0].getBoundingClientRect()
      const textarea = element[0].closest('.dd-modal-textarea-wrap')!.querySelector('textarea')!
      const inputBounds = textarea.getBoundingClientRect()
      expect(bounds.top).to.be.at.least(inputBounds.top)
      expect(bounds.bottom).to.be.at.most(inputBounds.bottom)
    }).then(element => {
      const bounds = element[0].getBoundingClientRect()
      editor().then(input => {
        const origin = input[0].getBoundingClientRect()
        editor().click(bounds.left - origin.left + 5, bounds.top - origin.top - 5, { scrollBehavior: false })
      })
    })
    cy.get('[role=dialog]').should('be.visible').contains('button', 'Krankenhaus').click()
    editor().should('contain.value', '\nKrankenhaus ').and('have.focus')
  })
})
