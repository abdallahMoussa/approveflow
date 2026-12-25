import { canView, getAllowedActions } from './permissions'
import {
  admin,
  backup,
  buildRequest,
  buildUser,
  employee,
  manager,
  team,
} from './test-fixtures'
import { REQUEST_STATUSES, type PurchaseRequest, type User } from './types'

const colleague = buildUser('colleague', { managerId: 'manager' })
const otherManager = buildUser('other-manager', { role: 'manager' })
const users = [...team, colleague, otherManager]

const pending = buildRequest({ status: 'pending_manager', currentApproverId: 'manager' })
const actions = (user: User, request: PurchaseRequest) =>
  getAllowedActions(user, request, users)

describe('canView', () => {
  it('lets the requester, their manager and any admin see a submitted request', () => {
    for (const user of [employee, manager, admin]) {
      expect(canView(user, pending, users)).toBe(true)
    }
  })

  it('hides it from colleagues and from managers of other teams', () => {
    expect(canView(colleague, pending, users)).toBe(false)
    expect(canView(otherManager, pending, users)).toBe(false)
  })

  it('keeps a draft private to its owner', () => {
    const draft = buildRequest()
    expect(canView(employee, draft, users)).toBe(true)
    expect(canView(manager, draft, users)).toBe(false)
    expect(canView(admin, draft, users)).toBe(false)
  })

  it('shows a backup approver only what was sent to them', () => {
    expect(canView(backup, pending, users)).toBe(false)
    expect(canView(backup, { ...pending, currentApproverId: 'backup' }, users)).toBe(true)
  })

  it('still shows a request to the backup approver who decided it', () => {
    const decided = buildRequest({
      status: 'approved',
      activity: [
        { id: '1', type: 'approved', actorId: 'backup', at: '2026-01-02', note: null },
      ],
    })
    expect(canView(backup, decided, users)).toBe(true)
  })
})

describe('getAllowedActions', () => {
  it('lets the owner edit and submit a draft', () => {
    expect(actions(employee, buildRequest())).toEqual(['edit', 'submit'])
  })

  it('lets the owner cancel and comment while the request is pending', () => {
    expect(actions(employee, pending)).toEqual(['cancel', 'comment'])
  })

  it('lets the current approver decide', () => {
    expect(actions(manager, pending)).toEqual([
      'approve',
      'reject',
      'request_changes',
      'comment',
    ])
  })

  it('does not let an admin skip the manager', () => {
    expect(actions(admin, pending)).toEqual(['comment'])
  })

  it('never lets anyone decide their own request', () => {
    for (const status of REQUEST_STATUSES) {
      const own = buildRequest({ status, currentApproverId: employee.id })
      expect(actions(employee, own)).not.toContain('approve')
    }
  })

  it('allows only comments on a closed request', () => {
    for (const status of ['approved', 'rejected', 'cancelled'] as const) {
      expect(actions(employee, buildRequest({ status }))).toEqual(['comment'])
    }
  })

  it('gives nothing to someone who cannot see the request', () => {
    expect(actions(otherManager, pending)).toEqual([])
  })
})
