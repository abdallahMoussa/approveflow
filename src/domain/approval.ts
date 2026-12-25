import { DomainError } from './errors'
import type { User } from './types'

/** Above this total an Admin must approve too. The exact limit does not need one. */
export const APPROVAL_LIMIT_CENTS = 5_000_00

/** Why this person is the approver. Shown to the requester before they submit. */
export type ApproverReason =
  'manager' | 'backup_for_manager' | 'no_manager' | 'no_manager_available' | 'above_limit'

export type ApprovalStep = {
  stage: 'manager' | 'admin'
  approverId: string
  reason: ApproverReason
}

function findUser(id: string | null, users: readonly User[]): User | undefined {
  return users.find((user) => user.id === id)
}

function managerStep(requester: User, users: readonly User[]): ApprovalStep | null {
  const manager = findUser(requester.managerId, users)
  if (!manager) return null
  if (!manager.isAway && manager.id !== requester.id) {
    return { stage: 'manager', approverId: manager.id, reason: 'manager' }
  }

  const backup = findUser(manager.backupApproverId, users)
  if (!backup || backup.isAway || backup.id === requester.id) return null
  return { stage: 'manager', approverId: backup.id, reason: 'backup_for_manager' }
}

function adminStep(
  reason: ApproverReason,
  excludedIds: readonly string[],
  users: readonly User[],
): ApprovalStep {
  const admins = users.filter(
    (user) => user.role === 'admin' && !excludedIds.includes(user.id),
  )
  const admin = admins.find((user) => !user.isAway) ?? admins[0]
  if (!admin) throw new DomainError('NO_APPROVER')
  return { stage: 'admin', approverId: admin.id, reason }
}

/** The people who must approve a request, in order. */
export function getApprovalRoute(
  requester: User,
  totalCents: number,
  users: readonly User[],
): ApprovalStep[] {
  const first = managerStep(requester, users)

  // The request starts with an Admin, so that single approval also covers the limit.
  if (!first) {
    const reason = requester.managerId === null ? 'no_manager' : 'no_manager_available'
    return [adminStep(reason, [requester.id], users)]
  }

  if (totalCents <= APPROVAL_LIMIT_CENTS) return [first]
  return [first, adminStep('above_limit', [requester.id, first.approverId], users)]
}
