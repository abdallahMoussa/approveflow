import type { Result } from 'axe-core'

const WCAG_AA = {
  runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
}

/** Puts the rule and the elements in the error, so a failure explains itself. */
function report(violations: Result[]) {
  const text = violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`,
  )
  throw new Error(`Accessibility problems\n${text.join('\n')}`)
}

function check() {
  cy.get('[aria-busy=true]').should('not.exist')
  cy.injectAxe()
  cy.checkA11y(undefined, WCAG_AA, report)
}

const looks = [
  { locale: 'en', theme: 'light' },
  { locale: 'ar', theme: 'dark' },
]

for (const { locale, theme } of looks) {
  it(`has no WCAG 2.2 AA problems that axe can find (${locale}, ${theme})`, () => {
    cy.visit('/sign-in')
    cy.setCookie('approveflow_locale', locale)
    cy.setCookie('approveflow_theme', theme)
    cy.reload()
    cy.get('html').should('have.attr', 'data-theme', theme)
    check()

    cy.get('button[value=admin]').click()
    cy.get('main section a[href^="/requests/PR-"]').first().as('request')
    cy.get('.recharts-bar').should('exist')
    check()

    cy.get('@request').click()
    cy.get('main textarea').should('exist')
    check()

    cy.visit('/requests')
    cy.get('main a[href^="/requests/PR-"]').should('exist')
    check()

    cy.visit('/reports')
    cy.get('.recharts-bar').should('have.length', 2)
    cy.get('summary').click()
    check()

    // With its error messages shown.
    cy.visit('/requests/new')
    cy.get('main form button[type=submit]').click()
    cy.get('[aria-invalid=true]').should('exist')
    check()
  })
}
