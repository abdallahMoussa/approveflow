import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RoleMenu } from './role-menu'
import { switchRole } from '@/server/session-actions'
import { renderWithProviders } from '@/test-utils'

jest.mock('@/server/session-actions', () => ({
  switchRole: jest.fn(),
  signOut: jest.fn(),
}))

function setup() {
  renderWithProviders(<RoleMenu name="Maya Lindqvist" role="employee" />)
  return {
    user: userEvent.setup(),
    toggle: screen.getByRole('button', { name: /switch role/i }),
  }
}

describe('RoleMenu', () => {
  it('uses the active language', () => {
    renderWithProviders(<RoleMenu name="مايا" role="employee" />, { locale: 'ar' })
    expect(screen.getByRole('button', { name: /تغيير الدور/ })).toHaveTextContent('موظف')
  })

  it('stays closed until the button is pressed', async () => {
    const { user, toggle } = setup()
    expect(screen.queryByRole('button', { name: 'Manager' })).not.toBeInTheDocument()

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Employee' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('sends the chosen role and closes', async () => {
    const { user, toggle } = setup()
    await user.click(toggle)
    await user.click(screen.getByRole('button', { name: 'Manager' }))

    const formData = jest.mocked(switchRole).mock.calls[0]?.[0]
    expect(formData?.get('role')).toBe('manager')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes on Escape and returns focus to the button', async () => {
    const { user, toggle } = setup()
    await user.click(toggle)
    await user.tab()
    await user.keyboard('{Escape}')

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })
})
