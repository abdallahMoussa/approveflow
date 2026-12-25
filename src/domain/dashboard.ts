import { canView, getAllowedActions } from './permissions'
import {
  averageApprovalHours,
  findApproved,
  listMonths,
  spendingByMonth,
  sumCents,
  type MonthlySpending,
} from './spending'
import { isPending } from './transitions'
import type { ActivityEvent, PurchaseRequest, User } from './types'

const WAITING_LIMIT = 5
const ACTIVITY_LIMIT = 6

export type RecentActivity = { event: ActivityEvent; request: PurchaseRequest }

export type Dashboard = {
  waitingForMeCount: number
  waitingForMe: PurchaseRequest[]
  pendingCount: number
  changesRequestedCount: number
  draftCount: number
  approvedThisMonthCents: number
  averageApprovalHours: number | null
  recentActivity: RecentActivity[]
  spendingByMonth: MonthlySpending[]
}

/** Everything is calculated from the requests this user may see, and from no others. */
export function buildDashboard(
  user: User,
  requests: readonly PurchaseRequest[],
  users: readonly User[],
  now: string,
): Dashboard {
  const visible = requests.filter((request) => canView(user, request, users))
  const count = (test: (request: PurchaseRequest) => boolean) =>
    visible.filter(test).length

  // Waiting for this person: a decision, or changes to their own request.
  const waiting = visible.filter(
    (request) =>
      getAllowedActions(user, request, users).includes('approve') ||
      (request.requesterId === user.id && request.status === 'changes_requested'),
  )
  const approved = findApproved(visible, {})
  const thisMonth = now.slice(0, 7)
  const firstMonth = new Date(`${thisMonth}-01T00:00:00Z`)
  firstMonth.setUTCMonth(firstMonth.getUTCMonth() - 11)

  return {
    waitingForMeCount: waiting.length,
    waitingForMe: waiting
      .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
      .slice(0, WAITING_LIMIT),
    pendingCount: count(({ status }) => isPending(status)),
    changesRequestedCount: count(({ status }) => status === 'changes_requested'),
    draftCount: count(({ status }) => status === 'draft'),
    approvedThisMonthCents: sumCents(
      approved.filter(({ approvedAt }) => approvedAt.startsWith(thisMonth)),
    ),
    averageApprovalHours: averageApprovalHours(approved),
    recentActivity: visible
      .flatMap((request) => request.activity.map((event) => ({ event, request })))
      .toSorted((a, b) => b.event.at.localeCompare(a.event.at))
      .slice(0, ACTIVITY_LIMIT),
    spendingByMonth: spendingByMonth(
      approved,
      listMonths(firstMonth.toISOString().slice(0, 7), thisMonth),
    ),
  }
}
