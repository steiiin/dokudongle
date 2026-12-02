const fixture = '/tests/e2e/fixtures/proofreading.html'
const input = () => cy.get<HTMLInputElement>('ion-input input')

describe('Local medical proofreading', () => {
  it('initializes one shared worker before any editor is focused', () => {
    let engineLoads = 0
    cy.intercept('**/proofreading/manifest.json', request => { engineLoads++; request.continue() })
    cy.visit(fixture)
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    input().should('not.have.focus')
    cy.get('textarea.dd-modal-textarea').should('not.exist')
    input().focus().blur()
    cy.contains('ion-button', 'Notizen').click()
    cy.get('textarea.dd-modal-textarea').should('be.visible')
    cy.then(() => expect(engineLoads).to.equal(1))
  })

  it('keeps inputs and shortcuts available while starting, then corrects and supports undo', () => {
    cy.visit(fixture)
    cy.get('#engine-status').should('not.have.text', 'idle')
    input().should('not.have.attr', 'readonly')
    input().type('lt ').should('have.value', 'laut ')
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    input().clear().type('Der Patietn ist wach.').should('have.value', 'Der Patient ist wach.')
    input().type('{ctrl}z').should('contain.value', 'Patietn')
  })

  for (const kind of ['input', 'textarea'] as const) {
    it(`checks the latest ${kind} text after loading without another keystroke or automatic edits`, () => {
      let release!: () => void
      const gate = new Promise<void>(resolve => { release = resolve })
      cy.intercept('**/proofreading/manifest.json', request => gate.then(() => { request.continue() }))
      cy.visit(fixture)
      if (kind === 'textarea') cy.contains('ion-button', 'Notizen').click()
      const editor = () => cy.get<HTMLInputElement | HTMLTextAreaElement>(
        kind === 'input' ? 'ion-input input' : 'textarea.dd-modal-textarea',
      )
      const latest = 'Der Patietn ist wach. Ein weiterer Patietn'
      editor().type('Der Patietn ist wach. Ein zweiter Patietn')
        .type('{selectall}').type(latest)
        .should('have.value', latest)
      cy.get('#engine-status').should('have.text', 'loading')
      editor().then(element => { element[0].setSelectionRange(4, 7) })
      cy.then(() => { release() })
      cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
      cy.get('.dd-proofreading-mark').should('have.length.at.least', 2)
      editor().should('have.value', latest).and('have.focus').should(element => {
        expect(element[0].selectionStart).to.equal(4)
        expect(element[0].selectionEnd).to.equal(7)
      })
    })
  }

  it('marks ambiguity, opens suggestions by keyboard, retains focus and accepts a suggestion', () => {
    cy.visit(fixture)
    input().focus()
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    input().type('krankehaus ').should('have.value', 'krankehaus ')
    cy.get('.dd-proofreading-mark').should('exist')
    input().trigger('keydown', { key: 'p', altKey: true })
    cy.get('[role=dialog]').should('be.visible').contains('ion-chip', 'Krankenhaus').click()
    input().should('have.value', 'Krankenhaus ').and('have.focus')
  })

  it('never initializes the engine in system mode and still expands shortcuts', () => {
    let engineLoads = 0
    cy.intercept('**/proofreading/manifest.json', request => { engineLoads++; request.continue() })
    cy.visit(fixture + '?system')
    cy.get('#assist-status').should('have.text', 'ready')
    input().should('have.attr', 'spellcheck', 'true')
    input().should('have.attr', 'autocorrect', 'on')
    input().type('lt ').should('have.value', 'laut ')
      .type('Patietn ').should('have.value', 'laut Patietn ')
    cy.get('#engine-status').should('have.text', 'idle')
    cy.get('.dd-proofreading-mark').should('not.exist')
    cy.then(() => expect(engineLoads).to.equal(0))
    cy.get('#app-mode').click()
    input().focus()
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    // Blur trims existing whitespace; opening text only marks it.
    input().should('have.value', 'laut Patietn')
    cy.get('#system').click()
    cy.get('#engine-status').should('have.text', 'idle')
    cy.get('.dd-proofreading-mark').should('not.exist')
  })

  it('keeps textarea shortcuts usable on failure and checks existing text after retry', () => {
    cy.intercept({ url: '**/proofreading/manifest.json', times: 1 }, { statusCode: 503 })
    cy.visit(fixture)
    cy.contains('ion-button', 'Notizen').click()
    cy.get('textarea.dd-modal-textarea').should('not.have.attr', 'readonly')
    cy.get('textarea.dd-modal-textarea').type('lt ').should('have.value', 'laut ')
    cy.get('textarea.dd-modal-textarea').type('Patietn').should('have.value', 'laut Patietn')
    cy.contains('button', 'Textprüfung erneut laden').should('be.visible').click()
    cy.get('#engine-status', { timeout: 60000 }).should('have.text', 'ready')
    cy.get('.dd-proofreading-mark').should('exist')
    cy.get('textarea.dd-modal-textarea').should('have.value', 'laut Patietn')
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
    cy.get('[role=dialog]').should('be.visible').contains('ion-chip', 'Krankenhaus').click()
    editor().should('contain.value', '\nKrankenhaus ').and('have.focus')
  })
})
