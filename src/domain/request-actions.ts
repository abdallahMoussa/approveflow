import { getApprovalRoute } from './approval'
import { DomainError } from './errors'
import { getAllowedActions, type RequestAction } from './permissions'
import { requestTotalCents } from './totals'
import { assertMove } from './transitions'
import type {
  ActivityType,
  ContentText,
  PurchaseRequest,
  RequestContent,
  RequestStatus,
  User,
} from './types'

export const MAX_NOTE_LENGTH = 500

export type ActionContext = {
  actor: User
  users: readonly User[]
  /** ISO time. Passed in so the functions stay pure and easy to test. */
  now: string
}

function assertAllowed(
  action: RequestAction,
  request: PurchaseRequest,
  { actor, users }: ActionContext,
): void {
  if (!getAllowedActions(actor, request, users).includes(action)) {
    throw new DomainError('FORBIDDEN')
  }
}

function record(
  request: PurchaseRequest,
  type: ActivityType,
  { actor, now }: ActionContext,
  note: ContentText | null = null,
): PurchaseRequest {
  const id = `${request.id}-${request.activity.length + 1}`
  const event = { id, type, actorId: actor.id, at: now, note }
  return { ...request, activity: [...request.activity, event] }
}

function moveTo(
  request: PurchaseRequest,
  status: RequestStatus,
  currentApproverId: string | null = null,
): PurchaseRequest {
  assertMove(request.status, status)
  return { ...request, status, currentApproverId }
}

/** Demo text is already in both languages and passes through unchanged. */
function cleanNote(
  note: ContentText,
  emptyCode: 'REASON_REQUIRED' | 'COMMENT_REQUIRED',
): ContentText {
  if (typeof note !== 'string') return note
  const text = note.trim()
  if (text === '') throw new DomainError(emptyCode)
  if (text.length > MAX_NOTE_LENGTH) throw new DomainError('TEXT_TOO_LONG')
  return text
}

function routeFor(request: PurchaseRequest, users: readonly User[]) {
  const requester = users.find(({ id }) => id === request.requesterId)
  if (!requester) throw new DomainError('NO_APPROVER')
  return getApprovalRoute(requester, requestTotalCents(request.items), users)
}

export function createDraft(
  id: string,
  content: RequestContent,
  context: ActionContext,
): PurchaseRequest {
  const draft: PurchaseRequest = {
    ...content,
    id,
    requesterId: context.actor.id,
    status: 'draft',
    currentApproverId: null,
    createdAt: context.now,
    submittedAt: null,
    activity: [],
  }
  return record(draft, 'created', context)
}

export function editRequest(
  request: PurchaseRequest,
  content: RequestContent,
  context: ActionContext,
): PurchaseRequest {
  assertAllowed('edit', request, context)
  const edited = { ...request, ...content }
  // Nobody else has seen a draft yet, so saving it again is not worth recording.
  return request.status === 'draft' ? edited : record(edited, 'edited', context)
}

/** Also used after changes were requested. The approvals then start again. */
export function submitRequest(
  request: PurchaseRequest,
  context: ActionContext,
): PurchaseRequest {
  assertAllowed('submit', request, context)
  const [first] = routeFor(request, context.users)
  if (!first) throw new DomainError('NO_APPROVER')

  const moved = moveTo(request, `pending_${first.stage}`, first.approverId)
  return record({ ...moved, submittedAt: context.now }, 'submitted', context)
}

export function approveRequest(
  request: PurchaseRequest,
  context: ActionContext,
): PurchaseRequest {
  assertAllowed('approve', request, context)
  const next =
    request.status === 'pending_manager' ? routeFor(request, context.users)[1] : undefined

  const moved = next
    ? moveTo(request, 'pending_admin', next.approverId)
    : moveTo(request, 'approved')
  return record(moved, 'approved', context)
}

export function rejectRequest(
  request: PurchaseRequest,
  reason: ContentText,
  context: ActionContext,
): PurchaseRequest {
  assertAllowed('reject', request, context)
  const note = cleanNote(reason, 'REASON_REQUIRED')
  return record(moveTo(request, 'rejected'), 'rejected', context, note)
}

export function requestChanges(
  request: PurchaseRequest,
  reason: ContentText,
  context: ActionContext,
): PurchaseRequest {
  assertAllowed('request_changes', request, context)
  const note = cleanNote(reason, 'REASON_REQUIRED')
  return record(moveTo(request, 'changes_requested'), 'changes_requested', context, note)
}

export function cancelRequest(
  request: PurchaseRequest,
  context: ActionContext,
): PurchaseRequest {
  assertAllowed('cancel', request, context)
  return record(moveTo(request, 'cancelled'), 'cancelled', context)
}

export function addComment(
  request: PurchaseRequest,
  body: ContentText,
  context: ActionContext,
): PurchaseRequest {
  assertAllowed('comment', request, context)
  return record(request, 'commented', context, cleanNote(body, 'COMMENT_REQUIRED'))
}
