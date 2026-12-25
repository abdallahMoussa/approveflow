import type { Role } from '../../src/domain/roles'

declare global {
  // Cypress adds its own commands through this namespace.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      signInAs(role: Role): void
      switchTo(role: Role): void
      /** Fills every step of the form with one item, and submits the request. */
      submitNewRequest(title: string, unitPrice: string): void
      actions(): Chainable<JQuery<HTMLElement>>
      progress(): Chainable<JQuery<HTMLElement>>
    }
  }
}

const NAMES = { employee: 'Maya Lindqvist', manager: 'Tomas Arden', admin: 'Ines Calder' }

Cypress.Commands.add('signInAs', (role) => {
  cy.visit('/sign-in')
  cy.get(`button[value=${role}]`).click()
  cy.contains('h2', 'Recent activity')
})

Cypress.Commands.add('switchTo', (role) => {
  cy.contains('button', 'Switch role').click()
  cy.get(`#role-menu button[value=${role}]`).click()
  cy.contains('header', NAMES[role])
})

Cypress.Commands.add('submitNewRequest', (title, unitPrice) => {
  const nextYear = new Date().getFullYear() + 1
  cy.contains('nav a', 'Requests').click()
  cy.contains('main a', 'New request').click()

  cy.get('[name=title]').type(title)
  cy.get('[name=neededBy]').type(`${nextYear}-06-01`)
  cy.get('[name=reason]').type('The team needs it for the next project.')
  cy.contains('button', 'Next').click()

  cy.get('[name="items[0].name"]').type('Camera')
  cy.get('[name="items[0].quantity"]').clear()
  cy.get('[name="items[0].quantity"]').type('2')
  cy.get('[name="items[0].unitPrice"]').type(unitPrice)
  cy.contains('button', 'Next').click()

  cy.get('[name=supplier]').type('Lens House')
  cy.contains('button', 'Next').click()

  cy.contains('h3', 'Who will approve this')
  cy.contains('button', 'Submit for approval').click()
  cy.contains('h1', title)
})

Cypress.Commands.add('actions', () => cy.contains('section', 'Actions'))
Cypress.Commands.add('progress', () => cy.contains('section', 'Approval progress'))
