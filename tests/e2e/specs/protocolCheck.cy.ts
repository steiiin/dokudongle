export {}

const dialog = () => cy.get('ion-modal:visible')
const emit = (id: string) => cy.get(`#${id}`).click({ force: true })

beforeEach(() => {
  cy.visit('/tests/e2e/fixtures/protocolCheck.html')
  emit('start')
  dialog().should('contain.text', 'Protokoll wird geprüft …')
})

it('decodes streamed UTF-8 JSON and displays findings only after completion', () => {
  emit('first')
  dialog().should('contain.text', 'Prüfergebnis wird empfangen …')
  dialog().should('not.contain.text', 'Bauchschmerzen und schmerzfreier Befund')
  emit('rest')
  dialog().should('contain.text', 'Prüfergebnis wird empfangen …')
  dialog().should('not.contain.text', 'Bauchschmerzen und schmerzfreier Befund')
  emit('complete')
  dialog().should('contain.text', 'Bauchschmerzen und schmerzfreier Befund')
    .and('contain.text', 'Müssen die Angaben angepasst werden?')
    .and('contain.text', 'Weiterhin Bauchschmerzen')
    .and('not.contain.text', 'Prüfergebnis wird empfangen …')
})

for (const failure of ['disconnect', 'refuse']) {
  it(`rejects ${failure} after valid JSON and resets progress on retry`, () => {
    emit('first')
    dialog().should('contain.text', 'Prüfergebnis wird empfangen …')
    emit('rest')
    emit(failure)
    dialog().should('contain.text', 'Prüfung nicht verfügbar')
      .and('not.contain.text', 'Bauchschmerzen und schmerzfreier Befund')
    dialog().contains('ion-button', 'Erneut prüfen').click()
    dialog().should('contain.text', 'Protokoll wird geprüft …')
    emit('first')
    dialog().should('contain.text', 'Prüfergebnis wird empfangen …')
    emit('rest')
    emit('complete')
    dialog().should('contain.text', 'Müssen die Angaben angepasst werden?')
  })
}
