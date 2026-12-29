const flavor = (label: string) => cy.get('#protocol-flavors').contains('ion-chip', label)
const explanation = () => cy.contains('ion-card-title', 'Aufklärung (').closest('ion-card')

for (const mode of ['md', 'ios']) {
  for (const width of [320, 1024]) {
    it(`selects explanation flavors without overflow at ${width}px (${mode})`, () => {
      cy.viewport(width, 720)
      cy.visit(`/tests/e2e/fixtures/explanationFlavors.html?mode=${mode}`)
      cy.contains('ion-card-title', 'Aufklärung (').should('not.exist')
      cy.contains('ion-card-title', 'Einwilligung').should('exist')
      for (const label of ['Verweigerung', 'Behandlung am Ort']) {
        flavor(label).should('have.attr', 'color', 'success').and('have.attr', 'aria-pressed', 'false')
      }
      cy.get('#protocol-flavors ion-chip').each(chip => {
        const bounds = chip[0].getBoundingClientRect()
        expect(bounds.width).to.be.greaterThan(0)
        expect(bounds.right).to.be.at.most(width)
        expect(chip[0].scrollWidth).to.be.at.most(Math.ceil(bounds.width))
      })
      cy.get('#protocol-flavors').screenshot(`explanation-flavors-${mode}-${width}`)

      flavor('Behandlung am Ort').click().should('have.attr', 'aria-pressed', 'true')
      cy.get('#protocol-flavors').should('not.contain.text', 'Verweigerung')
      explanation().should('contain.text', 'Aufklärung (BvO)').find('ion-select').should('not.exist')
      cy.contains('ion-button', 'RedFlags hinzufügen').scrollIntoView().click()
      cy.get('ion-modal:visible ion-searchbar input').type('orthostatische synkope')
      cy.get('ion-modal:visible').contains('ion-item', 'Orthostatische Synkope').click()
      cy.get('ion-modal:visible').should('not.exist')
      cy.get('ion-popover.redflag-subscenario-popover:visible').should('not.exist')
      cy.get('#report').should('contain.text', 'Orthostatische Synkope')

      flavor('Behandlung am Ort').click()
      cy.contains('ion-card-title', 'Aufklärung (').should('not.exist')
      cy.get('#report').should('not.contain.text', 'Orthostatische Synkope')
      flavor('Behandlung am Ort').click()
      explanation().find('.scenario-chip').should('contain.text', 'Synkope')
      cy.get('#report').should('contain.text', 'Orthostatische Synkope')

      flavor('Behandlung am Ort').click()
      flavor('Verweigerung').focus().trigger('keydown', { key: 'Enter' })
      flavor('Verweigerung').should('have.attr', 'aria-pressed', 'true')
      cy.get('#protocol-flavors').should('not.contain.text', 'Behandlung am Ort')
      explanation().find('ion-card-title').should(title => {
        expect(title.text().replaceAll('\u00ad', '')).to.equal('Aufklärung (Transportverweigerung)')
      })
      explanation().find('.scenario-chip').should('not.exist')
      cy.get('#report').should('not.contain.text', 'Orthostatische Synkope')
        .and('contain.text', 'Transport nicht gewünscht.')
      flavor('Verweigerung').blur()
      explanation().find('ion-card-title').should(title => {
        expect(title[0].clientWidth).to.be.greaterThan(100)
        expect(title[0].scrollWidth).to.be.at.most(title[0].clientWidth)
      })
      cy.get('ion-content').first().then(content => (content[0] as HTMLIonContentElement).scrollToBottom(0))
      explanation().should('be.visible').and(card => {
        expect(card[0].getBoundingClientRect().width).to.be.greaterThan(100)
        expect(card[0].getBoundingClientRect().height).to.be.greaterThan(40)
        expect(card[0].getBoundingClientRect().bottom).to.be.at.most(720)
      })
      cy.screenshot(`explanation-refusal-${mode}-${width}`, { capture: 'viewport' })
      cy.contains('ion-card-title', 'Einwilligung').should('exist')

      flavor('Verweigerung').focus().trigger('keydown', { key: ' ' })
      cy.contains('ion-card-title', 'Aufklärung (').should('not.exist')
      flavor('Behandlung am Ort').should('exist')
    })
  }
}
