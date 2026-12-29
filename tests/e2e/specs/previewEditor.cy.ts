export {}

const editMode = () => {
  cy.contains('ion-segment-button:visible', 'Bearbeiten').click()
  return cy.get('textarea:visible').should('not.have.attr', 'readonly')
}
const changesMode = () => cy.contains('ion-segment-button:visible', 'Änderungen').click()

describe('editable preview', () => {
  beforeEach(() => {
    cy.viewport(390, 844)
    cy.visit('/tests/e2e/fixtures/previewEditor.html')
  })

  it('edits without markers and reviews changes without opening the keyboard', () => {
    cy.get('.text-mirror').should('not.exist')
    cy.get('textarea').should('not.have.attr', 'readonly')
    cy.get('textarea').focus().then($input => {
      ($input[0] as HTMLTextAreaElement).setSelectionRange(8, 12)
    }).type('fit')
    cy.get('textarea').should('have.focus').and('contain.value', 'Patient fit, ruhig.')
    cy.get('[data-difference-id]').should('not.exist')
    changesMode()
    cy.get('textarea').should('have.attr', 'readonly')
    cy.get('textarea').should('not.have.focus').scrollTo('top')
    cy.get('[data-difference-id]').should('have.text', 'fit').click()
    cy.get('ion-popover ion-button').should('have.length', 1).and('have.attr', 'color', 'success')
    cy.contains('ion-popover ion-button', 'Generierten Text wiederherstellen').click()
    cy.get('ion-popover').should('have.class', 'overlay-hidden')
    cy.get('[data-difference-id]').should('not.exist')
    cy.get('textarea').should('contain.value', 'Patient wach, ruhig.').and('not.have.focus')
    editMode()
    cy.get('textarea').type('{moveToEnd} Weiter.')
    cy.get('textarea').should('contain.value', 'Weiter.')
  })

  it('reviews a manual deletion and restores the generated text', () => {
    cy.get('textarea').clear()
    changesMode()
    cy.get('.deletion').should('have.length', 1).click()
    cy.get('textarea').should('have.value', '')
    cy.get('.deletion').should($marker => {
      const marker = $marker[0]
      const rgb = getComputedStyle(marker).getPropertyValue('--ion-color-danger-rgb').trim()
      expect(getComputedStyle(marker, '::after').color).to.equal(`rgb(${rgb})`)
      expect(marker.getAttribute('data-change-type')).to.equal('deletion')
    })
    cy.get('ion-popover ion-button').should('have.length', 1).and('have.attr', 'color', 'success')
    cy.contains('ion-popover ion-button', 'Gelöschtes wiederherstellen').click()
    cy.get('[data-difference-id]').should('not.exist')
    cy.get('textarea').should('contain.value', 'Patient wach, ruhig.')
  })

  it('keeps the selection and scroll position when switching views', () => {
    let scrollTop = 0
    cy.get('textarea').focus().then($input => {
      ($input[0] as HTMLTextAreaElement).setSelectionRange(100, 110)
    }).scrollTo(0, 300).then($input => { scrollTop = $input[0].scrollTop })
    changesMode()
    cy.get('textarea').should($input => {
      const input = $input[0] as HTMLTextAreaElement
      expect([input.selectionStart, input.selectionEnd, input.scrollTop]).to.deep.equal([100, 110, scrollTop])
      expect(input.parentElement!.querySelector('.text-mirror')!.scrollTop).to.equal(scrollTop)
    })
    editMode()
    cy.get('textarea').should($input => {
      const input = $input[0] as HTMLTextAreaElement
      expect([input.selectionStart, input.selectionEnd, input.scrollTop]).to.deep.equal([100, 110, scrollTop])
    })
  })

  it('applies proofreading suggestions and tracks them as reversible changes', () => {
    cy.visit('/tests/e2e/fixtures/previewEditor.html?proofreading')
    cy.get('textarea').focus().should('have.value', 'Patietn')
    cy.contains('.dd-proofreading-tools button', 'Hinweise').click()
    cy.contains('.dd-proofreading-popover ion-chip', 'Patient').click()
    cy.get('textarea').should('have.value', 'Patient')
    cy.get('.dd-proofreading-popover').should('not.exist')
    changesMode()
    cy.get('[data-difference-id]').should('have.text', 'Patient').click()
    cy.contains('ion-popover ion-button', 'Generierten Text wiederherstellen').click()
    cy.get('ion-popover').should('have.class', 'overlay-hidden')
    cy.get('textarea').should('have.value', 'Patietn').and('not.have.focus')
    editMode()
    cy.get('textarea').focus().type('{moveToEnd} ')
    cy.get('textarea').should('have.value', 'Patient ')
    cy.get('textarea').type('{backspace}')
    cy.get('textarea').should('have.value', 'Patietn')
  })

  it('merges form changes, exposes tappable highlights, and restores the user version', () => {
    cy.get('textarea').should('have.value', 'Patient müde, ruhig.' + '\nWeitere Angaben bleiben unverändert.'.repeat(40))
    cy.get('#generate').click()
    cy.get('textarea').invoke('val').should('match', /^Patient schläfrig, unruhig\./)
    changesMode()
    cy.screenshot('editable-preview-conflict-mobile')
    cy.get('[data-conflict-id]').should('have.length', 1).click()
    cy.contains('ion-popover ion-button', 'Eigener Text').click()
    cy.get('[data-conflict-id]').should('not.exist')
    cy.get('[data-difference-id]').should('have.length', 1).and('contain.text', 'müde')
    cy.get('textarea').invoke('val').should('match', /^Patient müde, unruhig\./)
  })

  it('preserves typing, selection, scrolling, and highlight alignment', () => {
    cy.get('textarea').type('{moveToStart}Heute: ')
    cy.get('#generate').click()
    cy.get('textarea').invoke('val').should('match', /^Heute: Patient schläfrig, unruhig\./)
    changesMode()
    cy.get('textarea').then($input => {
      const input = $input[0] as HTMLTextAreaElement
      const mirror = input.parentElement!.querySelector('.text-mirror') as HTMLElement
      const style = getComputedStyle(input)
      expect(getComputedStyle(mirror).font).to.equal(style.font)
      expect(mirror.clientWidth).to.equal(input.clientWidth)
      expect(getComputedStyle(mirror).padding).to.equal(style.padding)
      input.setSelectionRange(7, 14)
      expect(input.value.slice(input.selectionStart, input.selectionEnd)).to.equal('Patient')
    })
    cy.get('textarea').scrollTo('bottom')
    cy.get('textarea').should($input => {
      const input = $input[0] as HTMLTextAreaElement
      expect(input.scrollTop).to.be.greaterThan(0)
      expect(input.parentElement!.querySelector('.text-mirror')!.scrollTop).to.equal(input.scrollTop)
    })
    cy.get('textarea').scrollTo('top')
    cy.get('[data-conflict-id]').focus().trigger('keydown', { key: 'Enter' })
    cy.contains('ion-popover ion-button', 'Neuer Text').click()
    cy.get('[data-conflict-id]').should('not.exist')
    cy.get('textarea').invoke('val').should('match', /^Heute: Patient schläfrig, unruhig\./)
  })

  it('shows a selectable deletion marker without inserting it in the text', () => {
    cy.get('#delete').click()
    changesMode()
    cy.get('.deletion').should('exist').focus().trigger('keydown', { key: 'Enter' })
    cy.contains('ion-popover ion-button', 'Eigener Text').click()
    cy.get('textarea').invoke('val').should('match', /^Patient müde, unruhig\./)
  })

  it('accepts multiline plain text and IME composition', () => {
    cy.get('textarea').clear().type('Erste Zeile{enter}<b>Nur Text</b>')
    cy.get('.text-mirror b').should('not.exist')
    cy.get('[data-difference-id]').should('not.exist')
    cy.get('textarea').trigger('compositionstart').then($input => {
      ($input[0] as HTMLTextAreaElement).value += ' ä'
    }).trigger('input', { isComposing: true })
    cy.get('[data-difference-id]').should('not.exist')
    cy.get('ion-segment').should('have.prop', 'disabled', true)
    cy.get('textarea').trigger('compositionend')
    cy.get('ion-segment').should('have.prop', 'disabled', false)
    changesMode()
    cy.get('[data-difference-id]').should('exist')
    cy.get('textarea').should('have.value', 'Erste Zeile\n<b>Nur Text</b> ä')
  })

  for (const choice of ['Eigener Text', 'Neuer Text']) {
    it(`keeps green additions separate from yellow replacements and conflicts: ${choice}`, () => {
      cy.get('#orientation').click()
      cy.get('textarea').type('{moveToEnd}added.')
      changesMode()
      cy.get('[data-change-type="insertion"]').should('have.text', 'added.')
      editMode()
      cy.get('textarea').then($input => {
        ($input[0] as HTMLTextAreaElement).setSelectionRange(0, 10)
      }).type('desorientiert')
      changesMode()
      cy.get('[data-change-type="replacement"]').should('have.text', 'desorientiert').and($marker => {
        const style = getComputedStyle($marker[0])
        expect(style.backgroundColor).to.equal(`rgba(${style.getPropertyValue('--ion-color-warning-rgb').trim()}, 0.3)`)
      })
      cy.get('[data-change-type="insertion"]').should('have.text', 'added.')
      cy.get('#qualify').click()
      cy.get('textarea').should('have.value', 'teilweise orientiert. added.')
      cy.get('[data-difference-id]').should('have.length', 2)
      cy.get('[data-change-type="insertion"]').should('have.text', 'added.').and($marker => {
        const style = getComputedStyle($marker[0])
        expect(style.backgroundColor).to.equal(`rgba(${style.getPropertyValue('--ion-color-success-rgb').trim()}, 0.3)`)
      })
      cy.get('[data-change-type="conflict"]').should('have.text', 'teilweise orientiert')
        .and($marker => {
          const style = getComputedStyle($marker[0])
          expect(style.backgroundColor).to.equal(`rgba(${style.getPropertyValue('--ion-color-warning-rgb').trim()}, 0.3)`)
        }).click()
      cy.get('ion-popover ion-button').should('have.length', 2)
      cy.contains('ion-popover ion-button', 'Eigener Text').should('have.attr', 'color', 'success')
      cy.contains('ion-popover ion-button', 'Neuer Text').should('have.attr', 'color', 'danger')
      cy.contains('ion-popover ion-button', choice).click()
      cy.get('ion-popover').should('have.class', 'overlay-hidden')
      const wording = choice === 'Eigener Text' ? 'desorientiert' : 'teilweise orientiert'
      cy.get('textarea').should('have.value', `${wording}. added.`)
      cy.get('[data-change-type="insertion"]').click()
      cy.get('ion-popover ion-button').should('have.length', 1).and('have.attr', 'color', 'danger')
      cy.contains('ion-popover ion-button', 'Eingefügtes entfernen').click()
      cy.get('textarea').should('have.value', `${wording}. `)
      cy.get('[data-change-type="insertion"]').should('not.exist')
      if (choice === 'Eigener Text') cy.get('[data-change-type="replacement"]').should('have.text', 'desorientiert')
    })
  }
})

describe('preview in the application', () => {
  it('preserves direct edits across tab changes, form updates and reload', () => {
    cy.then(() => Cypress.automation('remote:debugger:protocol', {
      command: 'Storage.clearDataForOrigin',
      params: { origin: new URL(Cypress.config('baseUrl')!).origin, storageTypes: 'all' },
    }))
    cy.viewport(390, 844)
    cy.visit('/tabs/doku')
    cy.contains('ion-chip', 'Verlegung').then($element => $element[0].scrollIntoView({ block: 'center' }))
      .click({ scrollBehavior: false })
    for (const [label, value] of [['Start', 'Radebeul'], ['Ziel', 'Dresden']]) {
      cy.get('ion-input').filter((_index, element) => (element as HTMLElement & { label?: string }).label === label)
        .find('input').should($input => expect($input[0].hasAttribute('readonly')).to.equal(false))
        .then($input => $input[0].scrollIntoView({ block: 'center' }))
        .type(value, { scrollBehavior: false })
    }
    cy.contains('ion-tab-button', 'Vorschau').click()
    cy.get('textarea:visible').should('contain.value', 'Radebeul').and('contain.value', 'Dresden').then($input => {
      const textarea = $input[0] as HTMLTextAreaElement
      textarea.value = textarea.value.replace('Dresden', 'Coswig')
    }).trigger('input')
    cy.get('[data-difference-id]:visible').should('not.exist')
    changesMode()
    cy.get('[data-difference-id]:visible').should('contain.text', 'Coswig')
    cy.contains('ion-tab-button', 'Eingabe').click()
    cy.get('ion-input').filter((_index, element) => (element as HTMLElement & { label?: string }).label === 'Start')
      .find('input').then($input => $input[0].scrollIntoView({ block: 'center' }))
      .type('{moveToEnd} Nord', { scrollBehavior: false })
    cy.contains('ion-tab-button', 'Vorschau').click()
    cy.get('textarea:visible').should('contain.value', 'Radebeul Nord').and('contain.value', 'Coswig')
      .and('not.contain.value', 'Dresden')
    cy.contains('ion-segment-button:visible', 'Änderungen').should('have.class', 'segment-button-checked')
    cy.screenshot('preview-changes-mobile')
    cy.get('ion-footer:visible').then($footer => {
      const footer = $footer[0].getBoundingClientRect()
      cy.get('#main-tab-bar').then($bar => expect(footer.bottom).to.be.at.most($bar[0].getBoundingClientRect().top + 1))
    })
    // The app persists after its existing three-second idle debounce.
    cy.wait(3200)
    cy.reload()
    cy.contains('ion-segment-button:visible', 'Bearbeiten').should('have.class', 'segment-button-checked')
    cy.get('[data-difference-id]:visible').should('not.exist')
    changesMode()
    cy.get('[data-difference-id]:visible').should('contain.text', 'Coswig')
    cy.get('textarea:visible').should('contain.value', 'Radebeul Nord').and('contain.value', 'Coswig')
      .and('not.contain.value', 'Dresden')
  })
})
