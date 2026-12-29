export {}

const picker = () => cy.get('ion-modal.redflag-scenario-modal:not(.overlay-hidden)')
const popover = () => cy.get('ion-popover.redflag-subscenario-popover:visible')
const child = (id: string) => popover().find(`ion-checkbox[data-subscenario-id="${id}"]`)
const orthostatic = 'synkope-bvo-orthostatisch'
const vasovagal = 'synkope-bvo-vasovagal'
const addButton = () => cy.contains('ion-button', 'RedFlags hinzufügen')
const openPicker = (query = 'Synkope') => {
  addButton().scrollIntoView().click()
  picker().find('ion-searchbar input').type(query)
}
const chooseParent = (name = 'Synkope') => {
  picker().contains('.entry-name', new RegExp(`^${name}\\s`)).closest('ion-item').click()
  popover().should('be.visible').find('h2').should('have.text', name)
  // Ionic makes the underlying modal inert while the popover owns focus.
  picker().should('have.prop', 'isOpen', true)
}
const closed = () => {
  popover().should('not.exist')
  picker().should('not.exist')
  cy.get('ion-popover.redflag-subscenario-popover .subscenario-editor').should('not.exist')
  addButton().shadow().find('button').should('be.focused')
}
const pressKey = (key: 'Escape' | ' ' | 'Tab', shift = false) => {
  const params = {
    key, code: key === ' ' ? 'Space' : key,
    windowsVirtualKeyCode: key === 'Escape' ? 27 : key === 'Tab' ? 9 : 32,
    modifiers: shift ? 8 : 0,
  }
  cy.then(() => Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchKeyEvent', params: { ...params, type: 'keyDown', text: key === ' ' ? ' ' : '' },
  }))
  cy.then(() => Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchKeyEvent', params: { ...params, type: 'keyUp' },
  }))
}

for (const mode of ['md', 'ios']) {
  for (const width of [320, 1024]) {
    describe(`redflag child selection at ${width}px (${mode})`, () => {
      beforeEach(() => {
        cy.viewport(width, 720)
        cy.visit(`/tests/e2e/fixtures/explanationFlavors.html?mode=${mode}`)
        cy.get('#protocol-flavors').contains('ion-chip', 'Behandlung am Ort').click()
      })

      it('updates children live, retains the parent with none selected, and reopens cleanly', () => {
        openPicker()
        chooseParent()
        child(orthostatic).should('have.attr', 'aria-checked', 'true').and('be.focused')
        child(vasovagal).should('have.attr', 'aria-checked', 'true')
        cy.get('#report').should('contain.text', 'Orthostatische Synkope').and('contain.text', 'Vasovagale Synkope')
        pressKey(' ')
        child(orthostatic).should('have.attr', 'aria-checked', 'false')
        cy.get('#report').should('not.contain.text', 'Orthostatische Synkope').and('contain.text', 'Vasovagale Synkope')
        child(vasovagal).click().should('have.attr', 'aria-checked', 'false')
        cy.get('#report').should('not.contain.text', 'Vasovagale Synkope').and('contain.text', 'Aufklärung bzgl. Synkope.')
        popover().contains('ion-button', 'Fertig').shadow().find('button').focus()
        pressKey('Tab')
        child(orthostatic).should('be.focused')
        pressKey('Tab', true)
        popover().contains('ion-button', 'Fertig').shadow().find('button').should('be.focused')
        popover().contains('ion-button', 'Fertig').click()
        closed()
        cy.get('.scenario-chip').should('have.length', 1).and('not.contain.text', 'alle Unterfälle')
        cy.get('.subscenario-chip[aria-pressed="true"]').should('not.exist')
        cy.get(`.subscenario-chip[aria-label="Orthostatische Synkope"]`).click()
        cy.get('#report').should('contain.text', 'Orthostatische Synkope')
        openPicker()
        chooseParent()
        child(orthostatic).should('have.attr', 'aria-checked', 'true')
        child(vasovagal).should('have.attr', 'aria-checked', 'true')
        popover().contains('ion-button', 'Fertig').click()
        closed()
        cy.get('.scenario-chip').should('have.length', 1).and('contain.text', 'alle Unterfälle')
      })

      it('fits a long child list and defers scrolling until both overlays close', () => {
        cy.viewport(width, 480)
        cy.get('ion-content').first().then(content => cy.spy(content[0] as HTMLIonContentElement, 'scrollToBottom').as('formScroll'))
        openPicker('Stumpfe Extremitätenverletzung')
        picker().find('ion-content').then(content => cy.spy(content[0] as HTMLIonContentElement, 'scrollToBottom').as('pickerScroll'))
        chooseParent('Stumpfe Extremitätenverletzung')
        popover().find('ion-checkbox').should('have.length.greaterThan', 8).first().click()
        popover().find('.subscenario-editor-list').then(list => {
          expect(list[0].scrollHeight).to.be.greaterThan(list[0].clientHeight)
          const originalScrollTop = list[0].scrollTop
          // The existing automatic-scroll helper schedules work after 300 ms.
          cy.wait(700)
          popover().find('.subscenario-editor-list').should(current => {
            expect(current[0].scrollTop).to.equal(originalScrollTop)
            expect(current[0].scrollWidth).to.be.at.most(current[0].clientWidth)
          })
        })
        cy.get('@formScroll').should('not.have.been.called')
        cy.get('@pickerScroll').should('not.have.been.called')
        popover().shadow().find('[part="content"]').should(content => {
          const bounds = content[0].getBoundingClientRect()
          expect(bounds.left).to.be.at.least(0)
          expect(bounds.right).to.be.at.most(width)
          expect(bounds.top).to.be.at.least(0)
          expect(bounds.bottom).to.be.at.most(480)
        })
        cy.screenshot(`redflags-children-${mode}-${width}`, { capture: 'viewport' })
        popover().contains('ion-button', 'Fertig').should('be.visible').click()
        closed()
        cy.get('@formScroll').should('have.been.calledOnce')
        cy.get('@pickerScroll').should('not.have.been.called')
      })

      if (width === 320) {
        for (const dismissal of ['backdrop', 'escape', 'back']) {
          it(`keeps live changes when dismissed with ${dismissal}`, () => {
            openPicker()
            chooseParent()
            child(orthostatic).click().should('have.attr', 'aria-checked', 'false')
            if (dismissal === 'backdrop') popover().shadow().find('ion-backdrop').click({ force: true })
            else if (dismissal === 'escape') pressKey('Escape')
            else cy.document().then(doc => {
              const handlers: { priority: number; handler: () => void }[] = []
              doc.dispatchEvent(new CustomEvent('ionBackButton', {
                detail: { register: (priority: number, handler: () => void) => handlers.push({ priority, handler }) },
              }))
              handlers.sort((a, b) => b.priority - a.priority)[0].handler()
            })
            closed()
            cy.get('.subscenario-chip[aria-label="Orthostatische Synkope"]').should('have.attr', 'aria-pressed', 'false')
            cy.get('#report').should('not.contain.text', 'Orthostatische Synkope').and('contain.text', 'Vasovagale Synkope')
            openPicker()
            popover().should('not.exist')
            picker().contains('.entry-name', /^Synkope\s/).should('exist')
          })
        }
      }
    })
  }
}
