import { CATALOGUE, CHANGES_NOTE, COMMENTS, REJECTION_REASONS } from './catalogue'
import { getUser, USERS } from './directory'
import {
  addComment,
  approveRequest,
  cancelRequest,
  createDraft,
  rejectRequest,
  requestChanges,
  submitRequest,
  type ActionContext,
} from '@/domain/request-actions'
import { isPending } from '@/domain/transitions'
import type { PurchaseRequest, RequestContent } from '@/domain/types'

type Outcome =
  | 'draft'
  | 'pending'
  | 'manager_approved'
  | 'approved'
  | 'changes_requested'
  | 'rejected'
  | 'cancelled'

type Plan = {
  requesterId: string
  /** Position in the list of purchases of the requester's department. */
  purchase: number
  daysAgo: number
  outcome: Outcome
}

const REQUESTERS = [
  'user-maya',
  'user-priya',
  'user-sofia',
  'user-hana',
  'user-ines',
  'user-jonas',
  'user-ali',
  'user-noah',
  'user-ruben',
  'user-ines',
  'user-tomas',
  'user-leila',
  'user-owen',
]

const CLOSED_COUNT = 46

/** Closed requests, spread over the year up to about three weeks ago. */
const CLOSED: readonly Plan[] = Array.from({ length: CLOSED_COUNT }, (_, index) => ({
  requesterId: REQUESTERS[index % REQUESTERS.length] ?? 'user-maya',
  purchase: index % 6,
  daysAgo: 360 - Math.round(index * 7.5),
  outcome: index % 8 === 5 ? 'rejected' : index % 13 === 9 ? 'cancelled' : 'approved',
}))

/** Recent requests, chosen so that every demo role has something to do. */
const RECENT: readonly Plan[] = [
  { requesterId: 'user-maya', purchase: 4, daysAgo: 13, outcome: 'manager_approved' },
  { requesterId: 'user-owen', purchase: 0, daysAgo: 12, outcome: 'pending' },
  { requesterId: 'user-jonas', purchase: 3, daysAgo: 11, outcome: 'approved' },
  { requesterId: 'user-priya', purchase: 1, daysAgo: 10, outcome: 'manager_approved' },
  { requesterId: 'user-maya', purchase: 0, daysAgo: 9, outcome: 'changes_requested' },
  { requesterId: 'user-noah', purchase: 0, daysAgo: 8, outcome: 'pending' },
  { requesterId: 'user-hana', purchase: 1, daysAgo: 7, outcome: 'pending' },
  { requesterId: 'user-ali', purchase: 5, daysAgo: 6, outcome: 'pending' },
  { requesterId: 'user-jonas', purchase: 5, daysAgo: 5, outcome: 'pending' },
  { requesterId: 'user-ines', purchase: 5, daysAgo: 5, outcome: 'pending' },
  { requesterId: 'user-priya', purchase: 3, daysAgo: 4, outcome: 'pending' },
  { requesterId: 'user-maya', purchase: 1, daysAgo: 3, outcome: 'pending' },
  { requesterId: 'user-sofia', purchase: 4, daysAgo: 2, outcome: 'pending' },
  { requesterId: 'user-maya', purchase: 2, daysAgo: 2, outcome: 'draft' },
]

const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000

/**
 * Builds the demo requests relative to a date. The history is made with the real
 * domain functions, so it always follows the approval rules.
 */
export function buildSeedRequests(baseDate: string): PurchaseRequest[] {
  const base = Date.parse(`${baseDate}T00:00:00Z`)
  return [...CLOSED, ...RECENT].map((plan, index) => buildRequest(plan, index, base))
}

function buildRequest(plan: Plan, index: number, base: number): PurchaseRequest {
  const requester = getUser(plan.requesterId)
  const createdAt = base - plan.daysAgo * DAY + (8 + (index % 7)) * HOUR
  // Recent decisions took a few hours, older ones between one and four days.
  const decisionGap = plan.daysAgo < 14 ? 4 * HOUR : (1 + (index % 4)) * DAY + 2 * HOUR

  const at = (actorId: string, time: number): ActionContext => ({
    actor: getUser(actorId),
    users: USERS,
    now: new Date(time).toISOString(),
  })

  const id = `PR-${1001 + index}`
  let request = createDraft(
    id,
    buildContent(plan, index, createdAt),
    at(requester.id, createdAt),
  )
  if (plan.outcome === 'draft') return request

  let time = createdAt + HOUR / 2
  request = submitRequest(request, at(requester.id, time))

  if (index % 3 === 0) {
    const comment = COMMENTS[index % COMMENTS.length] ?? ''
    request = addComment(request, comment, at(requester.id, time + HOUR))
  }

  const decide = (
    decision: (request: PurchaseRequest, context: ActionContext) => PurchaseRequest,
  ) => {
    if (!request.currentApproverId) throw new Error(`${id} has no approver`)
    time += decisionGap
    request = decision(request, at(request.currentApproverId, time))
  }

  switch (plan.outcome) {
    case 'pending':
      break
    case 'manager_approved':
      decide(approveRequest)
      break
    case 'approved':
      while (isPending(request.status)) decide(approveRequest)
      break
    case 'changes_requested':
      decide((current, context) => requestChanges(current, CHANGES_NOTE, context))
      break
    case 'rejected': {
      const reason = REJECTION_REASONS[index % REJECTION_REASONS.length] ?? ''
      decide((current, context) => rejectRequest(current, reason, context))
      break
    }
    case 'cancelled':
      request = cancelRequest(request, at(requester.id, time + 5 * HOUR))
  }
  return request
}

function buildContent(plan: Plan, index: number, createdAt: number): RequestContent {
  const { departmentId } = getUser(plan.requesterId)
  const purchase = CATALOGUE[departmentId]?.[plan.purchase]
  if (!purchase) throw new Error(`No purchase ${plan.purchase} for ${departmentId}`)

  return {
    ...purchase,
    departmentId,
    neededBy: new Date(createdAt + 28 * DAY).toISOString().slice(0, 10),
    attachmentName: index % 2 === 0 ? `quote-${1001 + index}.pdf` : null,
  }
}
