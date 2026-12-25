import { isPending } from './transitions'
import type { PurchaseRequest, User } from './types'

export const REQUEST_ACTIONS = [
  'edit',
  'submit',
  'approve',
  'reject',
  'request_changes',
  'cancel',
  'comment',
] as const

export type RequestAction = (typeof REQUEST_ACTIONS)[number]

const DECISIONS = ['approved', 'rejected', 'changes_requested']

export function canView(
  user: User,
  request: PurchaseRequest,
  users: readonly User[],
): boolean {
  if (request.requesterId === user.id) return true
  // A draft is private, even from an Admin, until it is submitted.
  if (request.status === 'draft') return false
  if (user.role === 'admin') return true

  const requester = users.find(({ id }) => id === request.requesterId)
  const isTeamManager = user.role === 'manager' && requester?.managerId === user.id
  // A backup approver sees only what was sent to them, during and after the decision.
  const isApprover = request.currentApproverId === user.id
  const hasDecided = request.activity.some(
    ({ actorId, type }) => actorId === user.id && DECISIONS.includes(type),
  )
  return isTeamManager || isApprover || hasDecided
}

/** The interface shows these actions and the server enforces the same list. */
export function getAllowedActions(
  user: User,
  request: PurchaseRequest,
  users: readonly User[],
): RequestAction[] {
  if (!canView(user, request, users)) return []

  const { status } = request
  const isOwner = request.requesterId === user.id
  const actions: RequestAction[] = []

  if (isOwner && (status === 'draft' || status === 'changes_requested')) {
    actions.push('edit', 'submit')
  }
  if (!isOwner && isPending(status) && request.currentApproverId === user.id) {
    actions.push('approve', 'reject', 'request_changes')
  }
  if (isOwner && (isPending(status) || status === 'changes_requested')) {
    actions.push('cancel')
  }
  if (status !== 'draft') actions.push('comment')

  return actions
}
