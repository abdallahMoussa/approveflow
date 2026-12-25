const TITLE = 'Cameras for the photo studio'

beforeEach(() => {
  cy.signInAs('employee')
})

it('lets a manager approve a request of an employee', () => {
  cy.submitNewRequest(TITLE, '1200')
  cy.contains('main', 'Waiting for manager')

  cy.switchTo('manager')
  cy.actions().contains('button', 'Approve').click()

  cy.contains('You approved the request.').should('have.focus')
  cy.get('main').should('not.contain', 'Waiting for manager')
  cy.contains('section', 'Activity')
    .find('ol li')
    .should('have.length', 3)
    .then((events) => {
      const text = events.toArray().map((event) => event.innerText)
      expect(text[0]).to.match(/^Created\s+Maya Lindqvist/)
      expect(text[1]).to.match(/^Submitted\s+Maya Lindqvist/)
      expect(text[2]).to.match(/^Approved\s+Tomas Arden/)
    })
})

it('needs the manager and then the admin above the limit', () => {
  cy.submitNewRequest(TITLE, '3000')
  cy.progress().should('contain', 'Admin, because the total is above $5,000')

  cy.switchTo('admin')
  cy.actions().should('not.contain', 'Approve')

  cy.switchTo('manager')
  cy.actions().contains('button', 'Approve').click()
  cy.contains('You approved the request.')
  cy.contains('main', 'Waiting for admin')
  cy.actions().contains('button', 'Approve').should('not.exist')

  cy.switchTo('admin')
  cy.actions().contains('button', 'Approve').click()
  cy.contains('You approved the request.')
  cy.progress().should('not.contain', 'Waiting for a decision')
  cy.get('main').should('not.contain', 'Waiting for admin')
})

it('blocks a rejection without a reason', () => {
  cy.submitNewRequest(TITLE, '1200')
  cy.switchTo('manager')

  cy.actions().contains('button', 'Reject').click()
  cy.actions().contains('button', 'Reject').click()
  cy.contains('Enter a reason.')
  cy.get('#reason').should('have.focus')
  cy.contains('main', 'Waiting for manager')

  cy.get('#reason').type('There is no budget for this now.')
  cy.actions().contains('button', 'Reject').click()
  cy.contains('You rejected the request.')
  cy.contains('section', 'Activity').should('contain', 'There is no budget for this now.')
})

it('hides the requests of other employees, also by URL', () => {
  cy.switchTo('admin')
  cy.contains('main a', 'Laptops for new engineers').click()
  cy.contains('h1', 'Laptops for new engineers')

  cy.location('pathname').then((path) => {
    cy.switchTo('employee')
    cy.visit(path)
    cy.contains('h1', 'This request is not available')
    cy.contains('Laptops for new engineers').should('not.exist')
  })
})
