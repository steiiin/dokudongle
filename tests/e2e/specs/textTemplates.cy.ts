const editor = () => cy.get<HTMLTextAreaElement>('textarea.dd-modal-textarea')
const openCourse = () => {
  cy.contains('ion-button', 'Verlauf')
    .then(($button) => { $button[0].scrollIntoView({ block: 'center' }) })
    .click({ scrollBehavior: false })
  editor().should('be.visible').and('not.have.attr', 'readonly')
  editor().clear()
}
const openTemplates = () => {
  cy.get('.dd-template-trigger').should('have.prop', 'disabled', false).click()
  cy.get('.dd-template-menu').should('be.visible')
  editor().should('be.focused')
  cy.contains('.dd-template-items ion-item', 'Ergebnis').click()
  cy.get('.dd-template-menu ion-list').should('have.attr', 'aria-label', 'Ergebnis')
}
const choose = (label: string) => {
  cy.contains('.dd-template-items ion-item', label).click()
  cy.get('.dd-template-menu').should('not.exist')
  editor().should('be.focused')
}

describe('Contextual text templates', () => {
  for (const width of [320, 1024]) {
    for (const dark of [false, true]) {
      it(`uses Ionic theme colors and scrolls long lists at ${width}px in ${dark ? 'dark' : 'light'} mode`, () => {
        cy.viewport(width, width === 320 ? 480 : 812)
        cy.visit(`/tests/e2e/fixtures/dodoTemplatePopover.html${dark ? '?dark' : ''}`)
        cy.get('#template-trigger').click()
        cy.contains('.dd-template-items ion-item', 'Viele Vorlagen').click()
        cy.get('#editor').should('be.focused')
        cy.get('.dd-template-items ion-item').first().shadow().find('button').should(($button) => {
          const doc = $button[0].ownerDocument
          const view = doc.defaultView!
          const reference = doc.querySelector('#theme-reference ion-item')!.shadowRoot!.querySelector('button')!
          const actualStyle = view.getComputedStyle($button[0])
          const referenceStyle = view.getComputedStyle(reference)
          expect(actualStyle.backgroundColor).to.equal(referenceStyle.backgroundColor)
          expect(actualStyle.color).to.equal(referenceStyle.color)
          expect(actualStyle.backgroundColor).not.to.equal(actualStyle.color)
          expect(actualStyle.getPropertyValue('--background-hover')).to.equal(referenceStyle.getPropertyValue('--background-hover'))
        })
        cy.get('.dd-template-list').should(($list) => {
          const doc = $list[0].ownerDocument
          const view = doc.defaultView!
          expect(view.getComputedStyle($list[0]).backgroundColor)
            .to.equal(view.getComputedStyle(doc.querySelector('#theme-reference')!).backgroundColor)
        })
        cy.get('.dd-template-items').should(($items) => {
          expect($items[0].scrollHeight).to.be.greaterThan($items[0].clientHeight)
        }).scrollTo('bottom')
        cy.get('.dd-template-menu ion-list').should('have.attr', 'aria-label', 'Viele Vorlagen')
        cy.contains('.dd-template-items ion-item', 'Vorlage 24').should('be.visible')
        cy.get('.dd-template-menu').should(($menu) => {
          const bounds = $menu[0].getBoundingClientRect()
          const anchor = $menu[0].ownerDocument.querySelector('#template-trigger')!.getBoundingClientRect()
          expect(bounds.top).to.be.at.least(12)
          expect(bounds.bottom).to.be.at.most(anchor.top)
          expect(bounds.left).to.be.at.least(0)
          expect(bounds.right).to.be.at.most(width)
        })
        cy.screenshot(`template-list-${width}-${dark ? 'dark' : 'light'}`)
        cy.contains('.dd-template-items ion-item', 'Vorlage 24').click()
        cy.get('.dd-template-menu').should('not.exist')
        cy.get('#editor').should('have.value', 'Text 24').and('be.focused')
      })
    }
  }

  for (const width of [320, 1024]) {
    it(`centers the toolbar and inserts after a word at ${width}px`, () => {
      cy.viewport(width, 812)
      cy.visit('/tabs/doku')
      openCourse()
      editor().type('Patient Ende')
      cy.get('.dd-template-trigger').should(($trigger) => {
        const button = $trigger[0].getBoundingClientRect()
        expect(button.width).to.equal(56)
        expect(button.height).to.equal(56)
        const toolbar = $trigger[0].closest('.dd-modal-actions')!.querySelector('ion-toolbar')!.getBoundingClientRect()
        expect(Math.abs((button.left + button.right) / 2 - (toolbar.left + toolbar.right) / 2)).to.be.lessThan(2)
        expect(Math.abs((button.top + button.bottom) / 2 - toolbar.top)).to.be.lessThan(2)
      })
      editor().then(($textarea) => { $textarea[0].setSelectionRange(3, 3) })
      openTemplates()
      // Opening immediately after typing must retain the committed text/model.
      cy.get('.dd-modal-toolbar ion-buttons[slot="end"] ion-button').should('have.length', 2)
      cy.get('.dd-template-menu ion-item.small-header').click()
      cy.get('.dd-template-menu ion-list').should('have.attr', 'aria-label', 'Vorlagen')
      editor().should('be.focused')
      cy.contains('.dd-template-items ion-item', 'Ergebnis').click()
      cy.contains('.dd-template-items ion-item', 'Verbleib vor Ort').should('be.visible')
        .parent().should('have.css', 'opacity', '1').and('not.have.class', 'template-forward-enter-active')
      cy.get('.dd-template-menu').should(($menu) => {
        const bounds = $menu[0].getBoundingClientRect()
        const trigger = $menu[0].ownerDocument.querySelector('.dd-template-trigger')!.getBoundingClientRect()
        expect(Math.abs((bounds.left + bounds.right) / 2 - (trigger.left + trigger.right) / 2)).to.be.lessThan(2)
        expect(bounds.bottom).to.be.at.most(trigger.top)
        expect(trigger.top - bounds.bottom).to.be.lessThan(16)
        expect(bounds.top).to.be.at.least(12)
      })
      if (width === 320) cy.screenshot('template-menu-320px')
      choose('Verbleib vor Ort')
      editor().should('have.value', 'Patient Verbleib vor Ort Ende')
      cy.get('.dd-modal-toolbar ion-buttons[slot="start"] ion-button').first().click()
      editor().should('have.value', 'Patient Ende')
      cy.get('.dd-modal-toolbar ion-buttons[slot="start"] ion-button').eq(1).click()
      editor().should('have.value', 'Patient Verbleib vor Ort Ende')
    })
  }

  it('supports keyboard navigation and restores the editor after selection', () => {
    cy.visit('/tabs/doku')
    openCourse()
    cy.get('.dd-template-trigger').shadow().find<HTMLButtonElement>('button')
      .should('not.be.disabled').and('have.attr', 'aria-label', 'Vorlagen').then(($button) => {
        $button[0].focus()
        $button[0].click() // Native keyboard-style activation has detail=0 and no pointer events.
      })
    // Slotted labels cover shadow buttons in Cypress hit-testing. Verify focus before sending keys directly.
    cy.contains('.dd-template-items ion-item', 'Ergebnis').shadow().find('button').should('be.focused').trigger('keydown', { key: 'ArrowRight', composed: true, force: true })
    cy.contains('.dd-template-items ion-item', 'Verbleib vor Ort').shadow().find('button').should('be.focused').trigger('keydown', { key: 'ArrowDown', composed: true, force: true })
    cy.contains('.dd-template-items ion-item', 'Zielklinik').shadow().find('button').should('be.focused').trigger('keydown', { key: 'Home', composed: true, force: true })
    cy.contains('.dd-template-items ion-item.small-header', 'Ergebnis').shadow().find('button').should('be.focused')
      .trigger('keydown', { key: 'End', composed: true, force: true })
    cy.contains('.dd-template-items ion-item', 'Zielklinik').shadow().find('button').should('be.focused')
      .trigger('keydown', { key: 'ArrowDown', composed: true, force: true })
    cy.contains('.dd-template-items ion-item.small-header', 'Ergebnis').shadow().find('button').should('be.focused')
      .trigger('keydown', { key: 'ArrowUp', composed: true, force: true })
    cy.contains('.dd-template-items ion-item', 'Zielklinik').shadow().find('button').should('be.focused')
      .trigger('keydown', { key: 'ArrowLeft', composed: true, force: true })
    cy.contains('.dd-template-items ion-item', 'Ergebnis').shadow().find('button').should('be.focused').type('{enter}', { force: true })
    cy.contains('.dd-template-items ion-item', 'Verbleib vor Ort').shadow().find('button').should('be.focused').type('{enter}', { force: true })
    editor().should('be.focused').and('have.value', 'Verbleib vor Ort')
  })

  it('completes only the location range and preserves ambiguous text', () => {
    cy.viewport(375, 812)
    cy.visit('/tabs/doku')
    openCourse()
    openTemplates()
    choose('Zielklinik')
    editor().should('have.value', 'Zielklinik ').type('radebe ')
      .should('have.value', 'Zielklinik KH Radebeul ')
    editor().type('lt ').should('have.value', 'Zielklinik KH Radebeul laut ')
    openTemplates()
    choose('Zielklinik')
    editor().type('rade').should('have.value', 'Zielklinik KH Radebeul laut Zielklinik rade')
    cy.contains('.dd-suggestion', 'KH Radebeul').should('be.visible')
    cy.contains('.dd-suggestion', 'Reha Radeburg').should('be.visible')
    editor().type(' ').should('have.value', 'Zielklinik KH Radebeul laut Zielklinik rade ')
    openTemplates()
    choose('Zielklinik')
    editor().type('radebe')
    cy.contains('.dd-suggestion', 'KH Radebeul').click()
    editor().should('have.value', 'Zielklinik KH Radebeul laut Zielklinik rade Zielklinik KH Radebeul')
  })

  it('dismisses without editing and preserves typed @ lookup in other fields', () => {
    cy.visit('/tabs/doku')
    openCourse()
    editor().type('Patient')
    cy.get('.dd-template-trigger').click()
    cy.get('.dd-template-menu').should('be.visible')
    cy.get('.dd-template-popover').shadow().find('ion-backdrop').click({ force: true })
    cy.get('.dd-template-menu').should('not.exist')
    editor().should('have.value', 'Patient').and('be.focused')
    cy.get('.dd-template-trigger').click()
    cy.get('.dd-template-menu').should('be.visible')
    cy.get('.dd-template-menu .dd-template-items ion-item').shadow().find('button').focus().should('be.focused').trigger('keydown', { key: 'Escape', composed: true, force: true })
    cy.get('.dd-template-menu').should('not.exist')
    cy.get('ion-modal.dd-input-modal ion-button[title="Zurück"]').click()
    cy.contains('ion-button', 'Situation').then(($button) => { $button[0].scrollIntoView({ block: 'center' }) }).click({ scrollBehavior: false })
    editor().should('be.visible').and('not.have.attr', 'readonly')
    cy.get('.dd-template-trigger').should('not.exist')
    cy.get('[aria-label="Textbaustein einfügen"]').should('not.exist')
    editor().clear().type('@radebe')
    cy.contains('.dd-suggestion', 'KH Radebeul').click()
    editor().should('have.value', 'KH Radebeul')
  })
})
