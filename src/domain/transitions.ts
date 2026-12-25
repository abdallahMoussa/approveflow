import { DomainError } from './errors'
import type { RequestStatus } from './types'

/** Every allowed move. A move that is not listed here is refused. */
const ALLOWED_MOVES: Record<RequestStatus, readonly RequestStatus[]> = {
  draft: ['pending_manager', 'pending_admin'],
  pending_manager: [
    'pending_admin',
    'approved',
    'rejected',
    'changes_requested',
    'cancelled',
  ],
  pending_admin: ['approved', 'rejected', 'changes_requested', 'cancelled'],
  changes_requested: ['pending_manager', 'pending_admin', 'cancelled'],
  approved: [],
  rejected: [],
  cancelled: [],
}

export function canMove(from: RequestStatus, to: RequestStatus): boolean {
  return ALLOWED_MOVES[from].includes(to)
}

export function assertMove(from: RequestStatus, to: RequestStatus): void {
  if (!canMove(from, to)) throw new DomainError('INVALID_MOVE')
}

export function isPending(status: RequestStatus): boolean {
  return status === 'pending_manager' || status === 'pending_admin'
}
