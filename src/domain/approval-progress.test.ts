import { getApprovalProgress } from './approval-progress'
import {
  approveRequest,
  rejectRequest,
  requestChanges,
  submitRequest,
} from './request-actions'
import { admin, buildRequest, employee, manager, team } from './test-fixtures'
import type { PurchaseRequest, User } from './types'

const by = (actor: User) => ({ actor, users: team, now: '2026-01-05T10:00:00.000Z' })
const states = (request: PurchaseRequest) =>
  getApprovalProgress(request, employee, team).map((step) => step.state)

const draft = buildRequest({
  items: [{ name: 'Server', quantity: 1, unitPriceCents: 9_000_00 }],
})
const submitted = submitRequest(draft, by(employee))
const afterManager = approveRequest(submitted, by(manager))

describe('getApprovalProgress', () => {
  it('follows a request through both approvals', () => {
    expect(states(draft)).toEqual(['not_reached', 'not_reached'])
    expect(states(submitted)).toEqual(['current', 'not_reached'])
    expect(states(afterManager)).toEqual(['approved', 'current'])
    expect(states(approveRequest(afterManager, by(admin)))).toEqual([
      'approved',
      'approved',
    ])
  })

  it('shows where a request was rejected', () => {
    expect(states(rejectRequest(afterManager, 'No budget', by(admin)))).toEqual([
      'approved',
      'rejected',
    ])
  })

  it('starts again after changes were requested', () => {
    const returned = requestChanges(afterManager, 'Add a quote', by(admin))
    expect(states(returned)).toEqual(['approved', 'changes_requested'])
    expect(states(submitRequest(returned, by(employee)))).toEqual([
      'current',
      'not_reached',
    ])
  })
})
