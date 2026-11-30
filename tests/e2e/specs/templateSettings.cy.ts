// Ionic Storage uses IndexedDB, which Cypress's localStorage reset does not clear.
const visitTemplateSettings = () => {
  cy.visit('/tabs/settings')
  cy.get('[data-testid="spellchecker-settings"]').should('be.visible')
  cy.window().then(win => win.Function(`return Promise.all([
    import('/src/store/template-settings.ts'), import('/src/services/text-assist/templates.ts')
  ]).then(async ([settings, templates]) => {
    const store = settings.useTemplateSettingsStore()
    await store.saveField('situation', [])
    await store.saveField('treatment.tasks', templates.templatesForContext('treatment.tasks'))
  })`)())
}
const templateModal = () => cy.get('ion-modal[data-testid="template-settings"]:visible')
const editModal = () => cy.get('ion-modal[data-testid="template-entry-editor"][data-test-presented]:visible')
const fieldInput = (label: string) => editModal().find(`ion-input input[aria-label="${label}"]`)
const textarea = (label: string) => editModal().find('ion-textarea').filter((_index, element) => (element as HTMLIonTextareaElement).label === label).find('textarea')
const pick = (label: string, choice: string) => {
  editModal().find('ion-select').filter((_index, element) => (element as HTMLIonSelectElement).label === label).click()
  cy.contains('ion-alert:visible .alert-radio-label', choice).click()
  cy.contains('ion-alert:visible button', 'OK').click()
  cy.get('ion-alert').should('not.exist')
}
const save = () => {
  editModal().contains('ion-button', 'Speichern').click()
  cy.get('ion-modal[data-testid="template-entry-editor"]:visible').should('not.exist')
}
const expand = (label: string) => row(label).children('ion-item').find('[data-template-toggle]').click().should('have.attr', 'aria-expanded', 'true')
const row = (label: string) => templateModal().contains('ion-label', new RegExp(`^${label}$`)).closest('[data-template-row]')
const edit = (label: string) => row(label).children('ion-item').click()
const keyboard = (label: string, key: string) => cy.contains('.dd-template-items ion-item:not(.small-header)', label)
  .shadow().find('button').should('be.focused').trigger('keydown', { key, composed: true, force: true })
const openField = (field: string) => {
  // Wait for Ionic's focus handoff before typing into a newly presented editor.
  cy.document().then(doc => {
    doc.addEventListener('ionModalDidPresent', event => (event.target as HTMLElement).setAttribute('data-test-presented', ''))
    doc.addEventListener('ionModalWillDismiss', event => (event.target as HTMLElement).removeAttribute('data-test-presented'))
  })
  cy.contains('[data-testid="spellchecker-settings"] ion-item', 'Text-Vorlagen').click()
  templateModal().find(`[data-template-field="${field}"] ion-item`).click()
}

// Browser-generated events exercise hit testing and disabled native buttons.
// Dispatching mouseup on document bypasses the grip's actual event path.
const nativeMouse = (type: 'mousePressed' | 'mouseMoved' | 'mouseReleased', x: number, y: number) => cy.window().then(win => {
  const frame = window.top!.document.querySelector('iframe.aut-iframe')!.getBoundingClientRect()
  return Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchMouseEvent',
    params: {
      type, x: frame.left + x * frame.width / win.innerWidth, y: frame.top + y * frame.height / win.innerHeight,
      button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mouseMoved' ? 0 : 1,
    },
  })
})

describe('Custom text template settings', () => {
  for (const width of [320, 1024]) {
    it(`creates, edits and persists nested templates and inserts suggestions at ${width}px`, () => {
      cy.viewport(width, 812)
      visitTemplateSettings()
      openField('situation')
      templateModal().contains('ion-button', 'Kategorie hinzufügen').click()
      fieldInput('Kategorie').type('Befunde')
      save()
      row('Befunde').find('ion-input, ion-button[title="Bearbeiten"]').should('not.exist')
      row('Befunde').find('ion-reorder').should('not.exist')
      row('Befunde').children('ion-item').find('[data-template-add="category"]').click()
      fieldInput('Kategorie').type('Bewusstsein')
      save()
      row('Bewusstsein').children('ion-item').find('[data-template-add="template"]').click()
      fieldInput('Bezeichnung').type('Status')
      textarea('Vorlagentext').type('Patient ist')
      pick('Anschließende Vorschläge', 'Eigene Wortliste')
      textarea('Wortliste').type('wach und orientiert\nansprechbar')
      editModal().find('ion-input, ion-textarea, ion-toolbar ion-button').each(element => {
        const bounds = element[0].getBoundingClientRect()
        expect(bounds.left).to.be.at.least(0)
        expect(bounds.right).to.be.at.most(width)
        expect(bounds.width).to.be.greaterThan(0)
      })
      cy.screenshot(`custom-template-edit-${width}`)
      save()
      templateModal().find('[data-template-row]').should('have.length', 3)
      templateModal().find('[data-template-row] > ion-item').each(element => {
        const bounds = element[0].getBoundingClientRect()
        expect(bounds.left).to.be.at.least(0)
        expect(bounds.right).to.be.at.most(width)
      })
      cy.screenshot(`custom-template-settings-${width}`)
      edit('Status')
      fieldInput('Bezeichnung').clear().type('Not saved')
      editModal().find('ion-button[title="Abbrechen"]').click()
      row('Status').should('be.visible')
      edit('Befunde')
      fieldInput('Kategorie').clear().type('Befund')
      save()
      cy.reload()
      openField('situation')
      row('Befund').should('be.visible')
      templateModal().find('[data-template-row]').should('have.length', 1)
      expand('Befund')
      expand('Bewusstsein')
      edit('Status')
      textarea('Vorlagentext').should('have.value', 'Patient ist')
      textarea('Wortliste').should('have.value', 'wach und orientiert\nansprechbar')
      editModal().find('ion-button[title="Abbrechen"]').click()
      // Cancel deletion without changing the saved tree.
      edit('Befund')
      editModal().contains('ion-button', 'Löschen').click()
      cy.contains('ion-alert:visible', 'Untereinträge bleiben erhalten').should('be.visible')
      cy.contains('ion-alert:visible button', 'Abbrechen').click()
      editModal().find('ion-button[title="Abbrechen"]').click()
      templateModal().find('ion-button[title="Zurück"]').click()
      templateModal().find('[data-template-field="situation"]').should('contain.text', '1 Vorlage')
      templateModal().find('ion-button[title="Zurück"]').click()
      cy.contains('ion-tab-button', 'Eingabe').click()
      cy.contains('ion-button', 'Situation').click()
      cy.get('ion-modal[data-test-presented]:visible textarea.dd-modal-textarea').should('be.visible').and('not.have.attr', 'readonly')
      cy.get('textarea.dd-modal-textarea').clear()
      cy.get('.dd-template-trigger').shadow().find<HTMLButtonElement>('button').then(button => {
        button[0].focus()
        button[0].click()
      })
      keyboard('Befund', 'ArrowRight')
      keyboard('Bewusstsein', 'ArrowRight')
      cy.contains('.dd-template-items ion-item', 'Status').shadow().find('button').should('be.focused').type('{enter}', { force: true })
      cy.get('textarea.dd-modal-textarea').should('be.focused').and('have.value', 'Patient ist ')
      cy.contains('.dd-suggestion', 'wach und orientiert').click()
      cy.get('textarea.dd-modal-textarea').should('have.value', 'Patient ist wach und orientiert')
    })
  }

  it('moves a template through its modal and preserves children when deleting a category', () => {
    visitTemplateSettings()
    openField('treatment.tasks')
    templateModal().contains('ion-button', 'Kategorie hinzufügen').click()
    fieldInput('Kategorie').type('Weitere')
    save()
    expand('Ergebnis')
    edit('Zielklinik')
    pick('Übergeordnete Kategorie', 'Weitere')
    save()
    row('Weitere').find('[data-template-row="hospital"]').should('be.visible')
    edit('Ergebnis')
    editModal().contains('ion-button', 'Löschen').click()
    cy.contains('ion-alert:visible button', 'Löschen').click()
    cy.get('ion-modal[data-testid="template-entry-editor"]:visible').should('not.exist')
    templateModal().find('ion-reorder-group[data-template-parent=""] > [data-template-row] > ion-item > ion-label').should(labels => {
      expect(Array.from(labels, label => label.textContent)).to.deep.equal(['Verbleib vor Ort', 'Weitere'])
    })
    cy.reload()
    openField('treatment.tasks')
    row('Verbleib vor Ort').should('be.visible')
    expand('Weitere')
    row('Weitere').find('[data-template-row="hospital"]').should('be.visible')
  })

  it('releases a stationary grip press and permits another drag or edit', () => {
    cy.viewport(375, 812)
    visitTemplateSettings()
    openField('treatment.tasks')
    row('Ergebnis').find('ion-reorder').should('not.exist')
    templateModal().contains('ion-button', 'Kategorie hinzufügen').click()
    fieldInput('Kategorie').type('Weitere')
    save()
    expand('Ergebnis')
    for (let attempt = 0; attempt < 2; attempt++) {
      templateModal().find('[data-template-row="result"] > ion-item > ion-reorder').then(handle => {
        const rect = handle[0].getBoundingClientRect()
        const x = rect.left + rect.width / 2
        const y = rect.top + rect.height / 2
        nativeMouse('mousePressed', x, y)
        templateModal().find('[data-template-row="result"]').should('have.class', 'reorder-selected')
        nativeMouse('mouseReleased', x, y)
        templateModal().find('.reorder-selected').should('not.exist')
      })
      cy.get('ion-modal[data-testid="template-entry-editor"]:visible').should('not.exist')
    }
    edit('Ergebnis')
    fieldInput('Kategorie').should('have.value', 'Ergebnis')
    editModal().find('ion-button[title="Abbrechen"]').click()
    expand('Ergebnis')
    row('Verbleib vor Ort').should('be.visible')
    row('Zielklinik').should('be.visible')
  })

  for (const input of ['mouse', 'touch'] as const) {
    for (const nested of [false, true]) {
      it(`collapses expanded ${nested ? 'nested' : 'root'} categories before ${input} dragging and persists sibling order`, () => {
        cy.viewport(375, 812)
        visitTemplateSettings()
        cy.window().then(win => win.Function(`return import('/src/store/template-settings.ts').then(async ({useTemplateSettingsStore}) => {
          await useTemplateSettingsStore().saveField('situation', [
            {kind:'category', id:'outer', label:'Outer', children:[
              {kind:'category', id:'inner', label:'Inner', children:[{kind:'template',id:'leaf',label:'Leaf',text:'Leaf'}]},
              {kind:'template',id:'sibling',label:'Sibling',text:'Sibling'}
            ]},
            {kind:'category', id:'other', label:'Other', children:[]}
          ])
        })`)())
        openField('situation')
        expand('Outer')
        expand('Inner')
        const source = nested ? 'inner' : 'outer'
        const target = nested ? 'sibling' : 'other'
        const parent = nested ? 'outer' : ''
        const selector = `[data-template-row="${source}"] > ion-item > ion-reorder`
        templateModal().find(selector).then(handle => {
          const element = handle[0]
          const start = element.getBoundingClientRect()
          const x = start.x + start.width / 2
          const y = start.y + start.height / 2
          if (input === 'mouse') {
            nativeMouse('mousePressed', x, y)
          } else {
            cy.window().then(win => {
              const touch = new win.Touch({ identifier: 1, target: element, clientX: x, clientY: y })
              element.dispatchEvent(new win.TouchEvent('touchstart', { bubbles: true, cancelable: true, composed: true, touches: [touch], changedTouches: [touch] }))
            })
          }
          templateModal().find(`#template-children-${source}`).should('not.be.visible')
          templateModal().find(`[data-template-row="${source}"]`).should('have.class', 'reorder-selected')
          templateModal().find(`[data-template-row="${target}"]`).then(destination => {
            const bounds = destination[0].getBoundingClientRect()
            const endY = bounds.top + bounds.height / 2
            if (input === 'mouse') {
              nativeMouse('mouseMoved', x, endY)
            } else {
              cy.window().then(win => {
                const touch = new win.Touch({ identifier: 1, target: element, clientX: x, clientY: endY })
                element.dispatchEvent(new win.TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [touch], changedTouches: [touch] }))
              })
            }
            templateModal().find(`[data-template-row="${source}"]`).should('have.attr', 'style').and('contain', 'translateY')
            if (input === 'mouse') {
              nativeMouse('mouseReleased', x, endY)
            } else {
              cy.window().then(win => {
                const touch = new win.Touch({ identifier: 1, target: element, clientX: x, clientY: endY })
                element.dispatchEvent(new win.TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [touch] }))
              })
            }
          })
        })
        const expectOrder = () => templateModal().find(`ion-reorder-group[data-template-parent="${parent}"] > [data-template-row]`).should(rows => {
          expect(Array.from(rows, element => element.getAttribute('data-template-row'))).to.deep.equal([target, source])
        })
        templateModal().find('.reorder-selected').should('not.exist')
        expectOrder()
        cy.get('ion-modal[data-testid="template-entry-editor"]:visible').should('not.exist')
        templateModal().find(`#template-children-${source}`).should('not.be.visible')
        expand(nested ? 'Inner' : 'Outer')
        row('Leaf').should('be.visible')
        cy.reload()
        openField('situation')
        if (nested) expand('Outer')
        expectOrder()
      })
    }
  }
})
