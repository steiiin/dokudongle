export {}

const fixture = '/tests/e2e/fixtures/proofreading.html'
const input = () => cy.get<HTMLInputElement>('ion-input input')

describe('Proofreading popover controls', () => {
  const popover = () => cy.get('.dd-proofreading-popover')
  const open = () => input().focus().trigger('keydown', { key: 'p', altKey: true })
  const visit = (query = '') => {
    cy.visit(`${fixture}?popover${query}`)
    input().focus()
    cy.get('.dd-proofreading-mark').should('exist')
    open()
    popover().should('be.visible')
  }
  const key = (key: string) => input().trigger('keydown', { key })
  const selectionIs = (start: number, end: number) => input().should('have.focus').should(element => {
    expect(element[0].selectionStart).to.equal(start)
    expect(element[0].selectionEnd).to.equal(end)
  })

  for (const mode of ['md', 'ios']) {
    it(`shows all suggestions and keeps the toolbar visible on a narrow ${mode} display`, () => {
      cy.viewport(320, 480)
      visit(`&ionicMode=${mode}`)
      popover().find('ion-chip[color="primary"]').should('have.length', 1)
        .and('have.text', 'Vorschlag 01').and('have.class', 'chip-outline').and('not.have.class', 'DdToggleChip--bold')
      popover().find('ion-chip[color="light"]').should('have.length', 11)
      popover().find('ion-chip').should(chips => {
        for (const chip of chips) {
          expect(chip).to.have.attr('tabindex', '-1')
          expect(chip).not.to.have.attr('aria-pressed')
        }
      })
      popover().find('ion-item, ion-list').should('not.exist')
      popover().find('.dd-proofreading-description').should('contain.text', 'Bitte prüfen Sie dieses Wort.')
      popover().should('not.contain.text', 'Schließen')
      const toolbarVisible = () => popover().find('ion-toolbar').should('have.length', 2).and('be.visible').should(toolbars => {
        for (const [index, toolbar] of [...toolbars].entries()) {
          const bounds = toolbar.getBoundingClientRect()
          const dialog = toolbar.closest('.dd-proofreading-popover')!.getBoundingClientRect()
          expect(bounds.height).to.be.at.least(index === 0 ? 32 : 48)
          expect(dialog.height).to.equal(250)
          expect(bounds.top).to.be.at.least(dialog.top)
          expect(bounds.bottom).to.be.at.most(dialog.bottom + 1)
          expect(dialog.right).to.be.at.most(320)
        }
      })
      toolbarVisible()
      popover().screenshot(`proofreading-popover-${mode}`)
      popover().find('.dd-proofreading-content').scrollTo('bottom').should(element => {
        expect(element[0].scrollTop).to.be.greaterThan(0)
        expect(element[0].scrollWidth).to.be.at.most(element[0].clientWidth)
      })
      toolbarVisible()
      popover().screenshot(`proofreading-popover-${mode}-scrolled`)
      popover().find('ion-chip').last().should('be.visible').should(element => {
        expect(element[0].getBoundingClientRect().height).to.be.greaterThan(32)
      })
      popover().contains('ion-button', 'Zum Wörterbuch').should('be.visible')
      popover().contains('ion-button', 'Ignorieren').should('be.visible')
      input().should('have.focus')
    })
  }

  for (const [color, replacement] of [['primary', 'Vorschlag 01'], ['light', 'Vorschlag 10']]) {
    it(`applies a ${color} chip suggestion with editor focus and supports undo`, () => {
      visit()
      input().then(element => { element[0].setSelectionRange(2, 2) })
      popover().contains(`ion-chip[color="${color}"]`, replacement).click()
      popover().should('not.exist')
      input().should('have.value', replacement).and('have.focus')
      input().should('not.have.attr', 'aria-controls')
      input().should('not.have.attr', 'aria-activedescendant')
      input().type('{ctrl}z').should('have.value', 'Testfehler')
      selectionIs(2, 2)
    })
  }

  it('navigates through chips and toolbar without scrolling the page or losing editor focus', () => {
    visit()
    key('ArrowDown')
    popover().find('ion-chip.keyboard-active').should('have.text', 'Vorschlag 01')
    for (let index = 0; index < 3; index++) key('ArrowDown')
    popover().find('ion-chip.keyboard-active').should('have.text', 'Vorschlag 04').and('be.visible')
    input().should('have.focus')
    key('Enter')
    input().should('have.value', 'Vorschlag 04').and('have.focus')
    input().type('{ctrl}z').should('have.value', 'Testfehler')
    cy.get('.dd-proofreading-mark').should('exist')
    open()
    // ArrowUp from an unopened selection starts at the last available action.
    key('ArrowUp')
    popover().find('ion-button.keyboard-active').should('contain.text', 'Ignorieren')
    key('ArrowUp')
    popover().find('ion-button.keyboard-active').should('contain.text', 'Zum Wörterbuch')
    key('ArrowUp')
    popover().find('ion-chip.keyboard-active').should('be.visible')
    popover().find('.dd-proofreading-content').should(element => expect(element[0].scrollTop).to.be.greaterThan(0))
    cy.window().its('scrollY').should('equal', 0)
    key('ArrowDown')
    key('ArrowDown')
    key('Enter')
    popover().should('not.exist')
    input().should('have.value', 'Testfehler').and('have.focus')
    cy.get('.dd-proofreading-mark').should('not.exist')
  })

  it('adds a word through the toolbar while retaining the original selection', () => {
    visit()
    key('Escape')
    input().then(element => { element[0].setSelectionRange(1, 6) })
    open()
    popover().contains('ion-button', 'Zum Wörterbuch').click()
    popover().should('not.exist')
    input().should('have.value', 'Testfehler')
    selectionIs(1, 6)
    cy.get('.dd-proofreading-mark').should('not.exist')
    input().blur().focus()
    cy.get('.dd-proofreading-mark').should('not.exist')
  })

  it('closes with Escape, Tab or focus loss and clears active descendant references', () => {
    visit()
    key('Escape')
    input().then(element => { element[0].setSelectionRange(1, 4) })
    for (const dismiss of ['Escape', 'Tab']) {
      open()
      key('ArrowDown')
      input().should('have.attr', 'aria-activedescendant')
      key(dismiss)
      popover().should('not.exist')
      input().should('not.have.attr', 'aria-controls')
      input().should('not.have.attr', 'aria-activedescendant')
      selectionIs(1, 4)
    }
    open()
    cy.get('#app-mode').focus()
    popover().should('not.exist')
    input().should('not.have.focus').and('not.have.attr', 'aria-controls')
  })

  it('offers only Ignore for grammar findings without replacements', () => {
    visit('&kind=grammar&count=0')
    popover().find('ion-list, ion-chip').should('not.exist')
    popover().find('ion-button').should('have.length', 1).and('contain.text', 'Ignorieren')
    key('ArrowDown')
    key('Enter')
    popover().should('not.exist')
    input().should('have.value', 'Testfehler').and('have.focus')
  })

  it('keeps a short suggestion set compact', () => {
    visit('&count=2')
    popover().find('ion-chip[color="primary"]').should('have.length', 1)
    popover().find('ion-chip[color="light"]').should('have.length', 1)
    popover().should(element => expect(element[0].getBoundingClientRect().height).to.be.lessThan(180))
    popover().contains('ion-button', 'Ignorieren').click()
    popover().should('not.exist')
    input().should('have.focus')
    cy.get('.dd-proofreading-mark').should('not.exist')
  })
})
