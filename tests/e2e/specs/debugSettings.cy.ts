export {}

const card = () => cy.get('[data-testid="debug-settings"]')
const download = () => card().find('ion-button')
  .then(button => { button[0].scrollIntoView({ block: 'center' }) })
  .should('be.visible').click({ scrollBehavior: false })
const capture = (text: string) => cy.window().then(win => win.Function('text', `
  return import('/src/store/doku.ts').then(async ({ useDokuStore }) => {
    const store = useDokuStore()
    store.doku.situation.setText(text)
    store.editPreview(text)
    await store.newProtocol()
  })
`)(text))

describe('debug protocol downloads', () => {
  for (const width of [320, 1024]) {
    it(`downloads JSONL and removes only exported entries at ${width}px`, () => {
      cy.viewport(width, 812)
      cy.visit('/tabs/settings')
      card().should('exist')
      cy.window().then(win => win.Function(`
        return Promise.all([import('/src/store/doku.ts'), import('/src/store/persistence.ts')])
          .then(async ([doku, persistence]) => {
            await doku.useDokuStore().newProtocol()
            await persistence.saveProtocolAuditEntries([])
          })
      `)())
      download()
      card().should('contain.text', 'Keine neuen Debug-Protokolle vorhanden.')

      const text = 'Ärztin: "Grüße"\nWeitere Angaben'
      capture(text)
      // Reload verifies the actual IndexedDB log, rather than only in-memory state.
      cy.reload()
      card().should('exist')
      let fileName = ''
      cy.window().then(win => {
        const click = win.HTMLAnchorElement.prototype.click
        cy.stub(win.HTMLAnchorElement.prototype, 'click').as('fileDownload').callsFake(function (this: HTMLAnchorElement) {
          fileName = this.download
          click.call(this)
        })
      })
      download()
      card().should('contain.text', 'Die exportierten Debug-Einträge wurden entfernt.')
      cy.get('@fileDownload').should('have.been.calledOnce')
      cy.then(() => cy.readFile(`${Cypress.config('downloadsFolder')}/${fileName}`, 'utf8')).then(content => {
        expect(content.endsWith('\n')).to.equal(true)
        expect(content.split('\n')).to.have.length(2)
        const entry = JSON.parse(content.trimEnd())
        expect(entry.protocolText).to.equal(text)
        expect(entry.doku.situation._text).to.equal(text)
        expect(entry.id).to.be.a('string')
      })
      card().find('ion-button').then(button => {
        const bounds = button[0].getBoundingClientRect()
        expect(bounds.left).to.be.at.least(0)
        expect(bounds.right).to.be.at.most(width)
      })
      cy.screenshot(`debug-settings-${width}`)
      download()
      card().should('contain.text', 'Keine neuen Debug-Protokolle vorhanden.')
      cy.get('@fileDownload').should('have.been.calledOnce')
      capture('Frisches Protokoll')
      download()
      card().should('contain.text', 'Die exportierten Debug-Einträge wurden entfernt.')
      cy.get('@fileDownload').should('have.been.calledTwice')
      cy.then(() => cy.readFile(`${Cypress.config('downloadsFolder')}/${fileName}`, 'utf8')).then(content => {
        const entries = content.trimEnd().split('\n').map((line: string) => JSON.parse(line))
        expect(entries).to.have.length(1)
        expect(entries[0].protocolText).to.equal('Frisches Protokoll')
      })
      cy.reload()
      download()
      card().should('contain.text', 'Keine neuen Debug-Protokolle vorhanden.')
    })
  }
})
