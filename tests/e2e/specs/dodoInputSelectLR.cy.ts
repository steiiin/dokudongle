const expectNativeFocus = (button: JQuery<HTMLElement>) => {
  const root = button[0].getRootNode() as ShadowRoot
  expect(root.activeElement).to.equal(button[0])
  expect(button[0].ownerDocument.activeElement).to.equal(root.host)
}

const pressKey = (key: 'Enter' | 'Escape') => {
  const params = { key, code: key, windowsVirtualKeyCode: key === 'Enter' ? 13 : 27 }
  cy.then(() => Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchKeyEvent', params: { ...params, type: 'keyDown', text: key === 'Enter' ? '\r' : '' },
  }))
  cy.then(() => Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchKeyEvent', params: { ...params, type: 'keyUp' },
  }))
}

const expectSideLabels = (row: string, left: string, right: string) => {
  cy.get(row).find('ion-button').eq(0).should('contain.text', `Li: ${left}`)
  cy.get(row).find('ion-button').eq(1).should('contain.text', `Re: ${right}`)
}

const expectRightIconAligned = () => {
  cy.contains('ion-modal:visible ion-select.dd-input-select', 'Fazialisparese')
    .shadow().find('[part="icon"]').then(icon => {
      cy.get('@right').find('ion-icon').should(right => {
        expect(right[0].getBoundingClientRect().right)
          .to.be.closeTo(icon[0].getBoundingClientRect().right, 1)
      })
    })
}

const expectOpposingEdges = (group: JQuery<HTMLElement>) => {
  const bounds = group[0].getBoundingClientRect()
  const buttons = group.find('ion-button')
  expect(buttons[0].getBoundingClientRect().left).to.be.closeTo(bounds.left, 1)
  expect(buttons[1].getBoundingClientRect().right).to.be.closeTo(bounds.right, 1)
  const leftLabel = buttons[0].querySelector('.dd-input-select-lr__button-label')!
  expect(leftLabel.getBoundingClientRect().left).to.be.closeTo(bounds.left, 1)
  expect(getComputedStyle(leftLabel).textAlign).to.equal('left')
  expect(getComputedStyle(buttons[1].querySelector('.dd-input-select-lr__button-label')!).textAlign)
    .to.equal('right')
}

const expectLabelAboveControls = (row: JQuery<HTMLElement>) => {
  const bounds = row[0].getBoundingClientRect()
  const label = row.find('.dd-input-select-lr__label')[0].getBoundingClientRect()
  const group = row.find('.dd-input-select-lr__buttons')
  const controls = group[0].getBoundingClientRect()
  expect(controls.top).to.be.at.least(label.bottom)
  expect(controls.left).to.be.closeTo(bounds.left, 1)
  expect(controls.right).to.be.closeTo(bounds.right, 1)
  expectOpposingEdges(group)
}

const expectRowFits = (row: JQuery<HTMLElement>) => {
  expect(row[0].scrollWidth).to.be.at.most(row[0].clientWidth)
  const bounds = row[0].getBoundingClientRect()
  row.find('ion-button').each((_, element) => {
    const button = element.getBoundingClientRect()
    expect(button.left).to.be.at.least(bounds.left - 1)
    expect(button.right).to.be.at.most(bounds.right + 1)
    expect(button.bottom).to.be.at.most(bounds.bottom + 1)
    const native = element.shadowRoot!.querySelector('button')!
    expect(native.scrollWidth).to.be.at.most(native.clientWidth)
    expect(native.scrollHeight).to.be.at.most(native.clientHeight)
    element.querySelectorAll('.dd-input-select-lr__button-label, ion-icon').forEach(child => {
      const content = child.getBoundingClientRect()
      expect(content.left).to.be.at.least(button.left - 1)
      expect(content.right).to.be.at.most(button.right + 1)
      expect(content.top).to.be.at.least(button.top - 1)
      expect(content.bottom).to.be.at.most(button.bottom + 1)
    })
  })
}

describe('Paired motor assessment selectors', () => {
  for (const width of [320, 1024]) {
    it(`selects each side independently and fits at ${width}px`, () => {
      cy.viewport(width, 812)
      // Separate loopback origins keep the two persisted test protocols independent.
      const url = new URL('/tabs/doku', Cypress.config('baseUrl')!)
      url.hostname = width === 320 ? '127.0.0.1' : 'localhost'
      cy.visit(url.href)
      cy.get('[data-examination="neuro"] .activate-examination').click({ scrollBehavior: 'center' })
      cy.get('ion-modal:visible').should('contain.text', 'Neurologischer Befund')
      cy.contains('.dd-input-select-lr', 'Armhalteversuch').as('arms')
      cy.contains('.dd-input-select-lr', 'Beinhalteversuch').as('legs')
      expectSideLabels('@arms', 'Ohne Absinken', 'Ohne Absinken')
      cy.get('@arms').find('.dd-input-select-lr__label').should('have.text', 'Armhalteversuch')

      cy.get('@arms').contains('ion-button', /^Li:/).as('left')
      cy.get('@left').shadow().find('button').should('have.attr', 'aria-label', 'Armhalteversuch: Li: Ohne Absinken')
      cy.get('@left').click()
      cy.get('ion-popover:visible').as('popover')
      cy.get('@popover').find('ion-item[aria-current="true"]').should('have.text', 'Ohne Absinken')
      cy.get('@popover').shadow().find('[part="content"]').then(content => {
        cy.get('@left').should(button => {
          const anchor = button[0].getBoundingClientRect()
          const bounds = content[0].getBoundingClientRect()
          expect(bounds.left).to.be.lessThan(anchor.right)
          expect(bounds.right).to.be.greaterThan(anchor.left)
          expect(bounds.top).to.be.at.least(anchor.bottom - 2)
        })
      })
      cy.get('@popover').contains('ion-item', 'Voll Absinken').click()
      cy.get('ion-popover:visible').should('not.exist')
      cy.get('ion-popover ion-content').should('not.exist')
      expectSideLabels('@arms', 'Voll Absinken', 'Ohne Absinken')
      expectSideLabels('@legs', 'Ohne Absinken', 'Ohne Absinken')
      cy.get('@left').shadow().find('button').should('have.attr', 'aria-label', 'Armhalteversuch: Li: Voll Absinken')

      cy.get('@arms').contains('ion-button', /^Re:/).as('right')
      // Native focus/events preserve shadow-DOM retargeting through Ionic's focus trap.
      cy.get('@right').should('be.visible').shadow().find('button').then(button => { button[0].focus(); expectNativeFocus(button) })
      cy.get('@right').shadow().find('button').should(expectNativeFocus)
      pressKey('Enter')
      cy.get('ion-popover:visible').find('ion-item[aria-current="true"]').should('have.text', 'Ohne Absinken')
      cy.get('ion-popover:visible').contains('ion-item', 'Leichtes Absinken')
        .should('be.visible').shadow().find('button').then(button => { button[0].focus(); expectNativeFocus(button) })
      pressKey('Enter')
      cy.get('ion-popover:visible').should('not.exist')
      cy.get('ion-popover ion-content').should('not.exist')
      expectSideLabels('@arms', 'Voll Absinken', 'Leichtes Absinken')
      cy.get('@right').shadow().find('button').should('have.attr', 'aria-label', 'Armhalteversuch: Re: Leichtes Absinken')
      cy.get('@right').shadow().find('button').should(expectNativeFocus)

      pressKey('Enter')
      cy.get('ion-popover:visible').should('be.visible')
      pressKey('Escape')
      cy.get('ion-popover:visible').should('not.exist')
      cy.get('ion-popover ion-content').should('not.exist')
      expectSideLabels('@arms', 'Voll Absinken', 'Leichtes Absinken')
      cy.get('@right').shadow().find('button').should(expectNativeFocus)

      cy.get('@legs').contains('ion-button', /^Li:/).click()
      cy.get('ion-popover:visible').contains('ion-item', 'Nur Restbewegung').click()
      cy.get('ion-popover:visible').should('not.exist')
      cy.get('ion-popover ion-content').should('not.exist')
      cy.get('@legs').contains('ion-button', /^Re:/).click()
      cy.get('ion-popover:visible').contains('ion-item', 'Keine Bewegung').click()
      cy.get('ion-popover:visible').should('not.exist')
      cy.get('ion-popover ion-content').should('not.exist')
      expectSideLabels('@legs', 'Nur Restbewegung', 'Keine Bewegung')
      expectSideLabels('@arms', 'Voll Absinken', 'Leichtes Absinken')

      cy.get('.dd-input-select-lr').each(expectRowFits)
      expectRightIconAligned()

      // Stress the rendered layout without changing the persisted assessment.
      cy.get('@arms').find('.dd-input-select-lr__button-label').eq(0).invoke('text', 'Li: Frei')
      cy.get('@arms').find('.dd-input-select-lr__button-label').eq(1).invoke('text', 'Re: Frei')
      if (width === 320) {
        cy.get('@arms').should(expectLabelAboveControls)
        cy.get('@arms').find('ion-button').then(buttons => {
          expect(buttons[0].getBoundingClientRect().top).to.equal(buttons[1].getBoundingClientRect().top)
        })
      } else {
        // Change the available container width without changing the viewport.
        cy.get('@arms').then(row => {
          const label = row.find('.dd-input-select-lr__label')[0]
          const group = row.find('.dd-input-select-lr__buttons')[0]
          const buttonsWidth = Array.from(group.querySelectorAll('ion-button'))
            .reduce((total, button) => total + button.getBoundingClientRect().width, 0)
          const threshold = parseFloat(getComputedStyle(label).flexBasis)
            + parseFloat(getComputedStyle(row[0]).columnGap)
            + buttonsWidth + parseFloat(getComputedStyle(group).columnGap)
          const expectInline = () => {
            const labelBounds = label.getBoundingClientRect()
            const controls = group.getBoundingClientRect()
            expect(controls.left).to.be.at.least(labelBounds.right)
            expect(controls.top).to.be.lessThan(labelBounds.bottom)
          }

          cy.wrap(row).invoke('css', 'width', `${threshold + 1}px`).should(expectInline)
          cy.wrap(row).invoke('css', 'width', `${threshold - 1}px`).should(() => expectLabelAboveControls(row))
          cy.wrap(row).invoke('css', 'width', `${threshold + 1}px`).should(expectInline)
          cy.wrap(row).invoke('css', 'width', '')
        })
      }
      cy.get('@arms').find('.dd-input-select-lr__buttons').then(group => {
        // Isolate wrapping inside the controls group from its outer flex growth.
        group[0].style.flex = '0 1 auto'
        group[0].style.width = '100%'
        const buttons = Array.from(group[0].querySelectorAll('ion-button'))
        const gap = parseFloat(group[0].ownerDocument.defaultView!.getComputedStyle(group[0]).columnGap)
        const combinedWidth = buttons.reduce((total, button) => total + button.getBoundingClientRect().width, gap)
        const expectSingleLines = () => {
          group[0].querySelectorAll('.dd-input-select-lr__button-label').forEach(label => {
            const range = label.ownerDocument.createRange()
            range.selectNodeContents(label)
            expect(range.getClientRects().length).to.equal(1)
          })
        }

        cy.wrap(group).invoke('css', 'width', `${combinedWidth + 1}px`).should(() => {
          expect(buttons[1].getBoundingClientRect().top).to.equal(buttons[0].getBoundingClientRect().top)
          expectOpposingEdges(group)
          expectSingleLines()
        })
        expectRightIconAligned()
        cy.wrap(group).invoke('css', 'width', `${combinedWidth - 1}px`).should(() => {
          expect(buttons[1].getBoundingClientRect().top).to.be.at.least(buttons[0].getBoundingClientRect().bottom)
          expectOpposingEdges(group)
          expectSingleLines()
        })
        expectRightIconAligned()
        cy.wrap(group).invoke('css', 'width', '')
        cy.wrap(group).invoke('css', 'flex', '')
      })

      cy.get('@arms').find('.dd-input-select-lr__button-label').eq(0)
        .invoke('text', `Li: ${'Eine sehr lange Beschreibung '.repeat(8)}`)
      cy.get('@arms').find('.dd-input-select-lr__button-label').eq(1)
        .invoke('text', `Re: ${'UnunterbrochenerText'.repeat(12)}`)
      cy.get('@arms').should(expectRowFits)
      cy.get('@arms').should(expectLabelAboveControls)
      expectRightIconAligned()
      cy.get('@arms').find('.dd-input-select-lr__button-label').each(label => {
        const range = label[0].ownerDocument.createRange()
        range.selectNodeContents(label[0])
        expect(range.getClientRects().length).to.be.greaterThan(1)
      })
    })
  }
})
