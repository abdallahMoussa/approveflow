import { APPROVAL_LIMIT_CENTS, getApprovalRoute } from './approval'
import {
  admin,
  backup,
  buildUser,
  employee,
  manager,
  secondAdmin,
  team,
} from './test-fixtures'
import type { User } from './types'

/** The same team with some people changed. */
function teamWith(...changed: User[]): User[] {
  return team.map((user) => changed.find(({ id }) => id === user.id) ?? user)
}

const awayManager = { ...manager, isAway: true }

describe('getApprovalRoute', () => {
  it('sends a request to the manager', () => {
    expect(getApprovalRoute(employee, 100_00, team)).toEqual([
      { stage: 'manager', approverId: 'manager', reason: 'manager' },
    ])
  })

  describe('approval limit', () => {
    it('is 5,000 USD', () => {
      expect(APPROVAL_LIMIT_CENTS).toBe(500_000)
    })

    it('needs only the manager at exactly 5,000.00', () => {
      expect(getApprovalRoute(employee, 5_000_00, team)).toHaveLength(1)
    })

    it('also needs an admin at 5,000.01', () => {
      expect(getApprovalRoute(employee, 5_000_01, team)).toEqual([
        { stage: 'manager', approverId: 'manager', reason: 'manager' },
        { stage: 'admin', approverId: 'admin', reason: 'above_limit' },
      ])
    })
  })

  describe('manager away', () => {
    it('sends the request to the backup approver', () => {
      expect(getApprovalRoute(employee, 100_00, teamWith(awayManager))).toEqual([
        { stage: 'manager', approverId: 'backup', reason: 'backup_for_manager' },
      ])
    })

    it('goes to an admin when the backup is away too', () => {
      const users = teamWith(awayManager, { ...backup, isAway: true })
      expect(getApprovalRoute(employee, 100_00, users)).toEqual([
        { stage: 'admin', approverId: 'admin', reason: 'no_manager_available' },
      ])
    })

    it('goes to an admin when there is no backup', () => {
      const users = teamWith({ ...awayManager, backupApproverId: null })
      expect(getApprovalRoute(employee, 100_00, users)[0]?.approverId).toBe('admin')
    })
  })

  it('sends a request without a manager straight to an admin, once', () => {
    const independent = buildUser('independent')
    expect(getApprovalRoute(independent, 9_000_00, [...team, independent])).toEqual([
      { stage: 'admin', approverId: 'admin', reason: 'no_manager' },
    ])
  })

  describe('nobody approves their own request', () => {
    it('skips a backup approver who is the requester', () => {
      const requester = { ...backup, managerId: 'manager' }
      const users = teamWith(awayManager, requester)
      expect(getApprovalRoute(requester, 100_00, users)[0]?.approverId).toBe('admin')
    })

    it('skips a user who is set as their own manager', () => {
      const requester = { ...manager, managerId: 'manager', backupApproverId: null }
      expect(getApprovalRoute(requester, 100_00, teamWith(requester))).toEqual([
        { stage: 'admin', approverId: 'admin', reason: 'no_manager_available' },
      ])
    })

    it('sends the request of an admin to another admin', () => {
      expect(getApprovalRoute(admin, 100_00, team)[0]?.approverId).toBe('second-admin')
    })
  })

  it('needs two different people when the manager is also an admin', () => {
    const requester = buildUser('requester', { managerId: 'admin' })
    const route = getApprovalRoute(requester, 9_000_00, [...team, requester])
    expect(route.map((step) => step.approverId)).toEqual(['admin', 'second-admin'])
  })

  it('prefers an admin who is not away', () => {
    const users = teamWith({ ...admin, isAway: true })
    expect(getApprovalRoute(employee, 9_000_00, users)[1]?.approverId).toBe(
      secondAdmin.id,
    )
  })

  it('fails loudly when nobody can approve', () => {
    expect(() => getApprovalRoute(admin, 100_00, [admin])).toThrow('NO_APPROVER')
  })
})
