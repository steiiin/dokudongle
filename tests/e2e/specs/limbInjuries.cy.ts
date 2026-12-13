export {}

const topModal = () => cy.get('ion-modal[data-presented="true"]').last()
const close = () => topModal().find('ion-button[title="Zurück"]').first().click()
const chip = (label: string) => topModal().contains('ion-chip', new RegExp(`^${label}$`)).scrollIntoView().click()
const save = () => topModal().find('[data-save-limb-injury]').scrollIntoView().click()
const openLimbs = () => {
  cy.get('[data-stu-region="limbs"] > ion-item').scrollIntoView().click()
  topModal().find('ion-title').should('have.text', 'Arme/Beine')
}

for (const width of [375, 1024]) {
  describe(`limb injuries at ${width}px`, () => {
    beforeEach(() => {
      cy.viewport(width, 812)
      cy.visit('/tests/e2e/fixtures/examination.html?all&trauma&symptoms')
      cy.document().then(doc => {
        doc.addEventListener('ionModalDidPresent', event => (event.target as HTMLElement).setAttribute('data-presented', 'true'))
        doc.addEventListener('ionModalWillDismiss', event => (event.target as HTMLElement).removeAttribute('data-presented'))
      })
    })

    it('shares multiple localized injuries with Symptoms and deletes the extremity without confirmation', () => {
      openLimbs()
      topModal().should('not.contain.text', 'Untersuchung')
      topModal().find('.activate-examination').should('have.length', 4)
      topModal().find('ion-select').should('not.exist')
      cy.get('#report').should('not.contain.text', 'STU:').and('not.contain.text', 'pDMS')
      cy.get('[data-examination="stu-limb-armLeft"] .activate-examination').click()
      cy.get('[data-limb-section="armLeft"]').should('contain.text', 'Linker Arm').and('contain.text', 'Intakt')
      cy.get('[data-inactive-limbs]').should('not.contain.text', 'Linker Arm verletzt')
      cy.get('[data-block-source="injured_arm_left"]').click()
      topModal().find('ion-title').should('have.text', 'Linker Arm')
      topModal().find('[data-limb-injury]').should('not.exist')
      topModal().should('contain.text', 'Wo?').and('contain.text', 'Was ist auffällig?')
      chip('Unterarm')
      chip('Fehlstellung')
      chip('Druckschmerz')
      chip('V. a. Fraktur')
      topModal().find('[data-injury-precision] > summary').scrollIntoView().click()
      topModal().contains('ion-select', 'Abschnitt').click()
      cy.contains('ion-popover:visible ion-item', 'distal').click()
      cy.get('ion-popover:visible').should('not.exist')
      save()
      cy.get('#report').should('contain.text', 'Unterarm li. distal: Druckschmerz, Fehlstellung; V. a. Fraktur')
      topModal().find('[data-add-limb-injury]').scrollIntoView().click()
      chip('Ellenbogen'); chip('Wunde'); chip('Schürfwunde')
      save()
      topModal().find('[data-limb-injury]').should('have.length', 2)
      topModal().contains('ion-button', 'Kritische Blutung dokumentieren').scrollIntoView().click()
      topModal().find('ion-title').should('have.text', 'Kritische Blutung')
      topModal().find('textarea').type('Blutung am Arm versorgt')
      close()
      topModal().find('ion-title').should('have.text', 'Linker Arm')
      topModal().find('ion-content').then($content => expect($content[0].scrollWidth).to.be.at.most(width))
      close()
      topModal().find('ion-title').should('have.text', 'Arme/Beine')
      cy.get('[data-block-source="injured_arm_left"]').should('be.focused')
      close()
      cy.get('ion-modal[data-presented="true"]').should('not.exist')
      cy.get('[data-injury-card="armLeft"]').scrollIntoView().click()
      topModal().find('ion-title').should('have.text', 'Linker Arm')
      topModal().find('[data-limb-injury]').should('have.length', 2)
      topModal().contains('ion-chip', /^Unterarm$/).should('have.attr', 'aria-pressed', 'true')
      cy.get('#report').invoke('text').then(text => {
        expect(text.match(/Unterarm li\./g)).to.have.length(1)
        expect(text.match(/Ellenbogen li\./g)).to.have.length(1)
        expect(text.match(/pDMS distal intakt/g)).to.have.length(1)
        expect(text.slice(text.indexOf('STU:'), text.indexOf('D:'))).not.to.contain('pDMS')
        expect(text.indexOf('Arm li.: pDMS distal intakt')).to.be.greaterThan(text.indexOf('E:'))
        expect(text).to.contain('Blutung am Arm versorgt')
        expect(text).not.to.contain('offene Fraktur')
      })
      close()
      openLimbs()
      cy.get('[data-limb-section="armLeft"] ion-toggle').click()
      cy.get('ion-alert').should('not.exist')
      cy.get('[data-limb-section="armLeft"]').should('not.exist')
      cy.get('[data-examination="stu-limb-armLeft"] .activate-examination').should('be.focused')
      cy.get('#report').should('not.contain.text', 'Unterarm').and('not.contain.text', 'Ellenbogen')
        .and('not.contain.text', 'pDMS').and('contain.text', 'Blutung am Arm versorgt')
      cy.get('[data-examination="stu-limb-armLeft"] .activate-examination').click()
      cy.get('[data-block-source="injured_arm_left"]').click()
      topModal().find('ion-title').should('have.text', 'Linker Arm')
      topModal().find('[data-limb-injury]').should('not.exist')
      topModal().contains('ion-select', 'pDMS').should('contain.text', 'Intakt')
    })

    it('offers the correct locations on every limb and starts each pDMS independently', () => {
      openLimbs()
      const entries = [
        { key: 'armLeft', source: 'injured_arm_left', label: 'Linker Arm', location: 'Schulter' },
        { key: 'armRight', source: 'injured_arm_right', label: 'Rechter Arm', location: 'Ellenbogen' },
        { key: 'legLeft', source: 'injured_leg_left', label: 'Linkes Bein', location: 'Knie' },
        { key: 'legRight', source: 'injured_leg_right', label: 'Rechtes Bein', location: 'Sprunggelenk' },
      ]
      for (const entry of entries) {
        cy.get(`[data-examination="stu-limb-${entry.key}"] .activate-examination`).scrollIntoView().click()
        cy.get(`[data-limb-section="${entry.key}"] ion-select`).should('contain.text', 'Intakt').scrollIntoView().click()
        cy.contains('ion-popover:visible ion-item', 'Gestört').click()
        cy.get('ion-popover:visible').should('not.exist')
        cy.get(`[data-limb-section="${entry.key}"] ion-input input`).should('be.focused').type('Taubheit')
        cy.get(`[data-limb-section="${entry.key}"] ion-select`).click()
        cy.contains('ion-popover:visible ion-item', 'Nicht anwendbar').click()
        cy.get('ion-popover:visible').should('not.exist')
        cy.get(`[data-block-source="${entry.source}"]`).scrollIntoView().click()
        topModal().find('ion-title').should('have.text', entry.label)
        chip(entry.location)
        save()
        cy.get('#report').should('contain.text', entry.location)
        close()
        topModal().find('ion-title').should('have.text', 'Arme/Beine')
      }
      cy.get('[data-limb-section]').should('have.length', 4)
      cy.get('[data-inactive-limbs] .activate-examination').should('not.exist')
      cy.get('#report').should('not.contain.text', 'pDMS distal intakt')
    })
  })
}
