import { assertMove, canMove } from './transitions'
import { REQUEST_STATUSES, type RequestStatus } from './types'

const VALID: [RequestStatus, RequestStatus][] = [
  ['draft', 'pending_manager'],
  ['draft', 'pending_admin'],
  ['pending_manager', 'pending_admin'],
  ['pending_manager', 'approved'],
  ['pending_manager', 'rejected'],
  ['pending_manager', 'changes_requested'],
  ['pending_manager', 'cancelled'],
  ['pending_admin', 'approved'],
  ['pending_admin', 'rejected'],
  ['pending_admin', 'changes_requested'],
  ['pending_admin', 'cancelled'],
  ['changes_requested', 'pending_manager'],
  ['changes_requested', 'pending_admin'],
  ['changes_requested', 'cancelled'],
]

describe('status moves', () => {
  it('allows exactly the listed moves out of all 49 pairs', () => {
    const allowed = REQUEST_STATUSES.flatMap((from) =>
      REQUEST_STATUSES.filter((to) => canMove(from, to)).map((to) => `${from} > ${to}`),
    )
    expect(allowed.sort()).toEqual(VALID.map(([from, to]) => `${from} > ${to}`).sort())
  })

  it('throws on any other move', () => {
    expect(() => assertMove('approved', 'draft')).toThrow('INVALID_MOVE')
    expect(() => assertMove('pending_manager', 'approved')).not.toThrow()
  })
})
