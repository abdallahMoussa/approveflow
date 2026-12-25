import { requestTotalCents } from './totals'
import type { PurchaseRequest } from './types'

/** Calendar dates, YYYY-MM-DD. Both ends are included, and an empty end is open. */
export type Period = { from?: string | null; to?: string | null }

/** An approved request with the time of its last approval. */
export type ApprovedRequest = { request: PurchaseRequest; approvedAt: string }

export type DepartmentSpending = {
  departmentId: string
  count: number
  totalCents: number
}

export type MonthlySpending = { month: string; count: number; totalCents: number }

export type SpendingReport = {
  totalCents: number
  count: number
  averageApprovalHours: number | null
  byDepartment: DepartmentSpending[]
  byMonth: MonthlySpending[]
}

/** The reports and the CSV file both start here, so they always show the same data. */
export function findApproved(
  requests: readonly PurchaseRequest[],
  { from, to }: Period,
): ApprovedRequest[] {
  return requests
    .flatMap((request) => {
      if (request.status !== 'approved') return []
      const approval = request.activity.findLast(({ type }) => type === 'approved')
      return approval ? [{ request, approvedAt: approval.at }] : []
    })
    .filter(({ approvedAt }) => {
      const day = approvedAt.slice(0, 10)
      return (!from || day >= from) && (!to || day <= to)
    })
    .toSorted((a, b) => a.approvedAt.localeCompare(b.approvedAt))
}

export function averageApprovalHours(
  approved: readonly ApprovedRequest[],
): number | null {
  if (approved.length === 0) return null
  const hours = approved.map(({ request, approvedAt }) => {
    const submittedAt = request.submittedAt ?? request.createdAt
    return (Date.parse(approvedAt) - Date.parse(submittedAt)) / 3_600_000
  })
  return hours.reduce((sum, value) => sum + value, 0) / hours.length
}

export function sumCents(approved: readonly ApprovedRequest[]): number {
  return approved.reduce((sum, { request }) => sum + requestTotalCents(request.items), 0)
}

/** Every month from the first to the last, both YYYY-MM. */
export function listMonths(first: string, last: string): string[] {
  const months: string[] = []
  const date = new Date(`${first}-01T00:00:00Z`)
  while (date.toISOString().slice(0, 7) <= last) {
    months.push(date.toISOString().slice(0, 7))
    date.setUTCMonth(date.getUTCMonth() + 1)
  }
  return months
}

/** Months without spending are included, because a gap would hide them in a chart. */
export function spendingByMonth(
  approved: readonly ApprovedRequest[],
  months: readonly string[],
): MonthlySpending[] {
  return months.map((month) => {
    const inMonth = approved.filter(({ approvedAt }) => approvedAt.startsWith(month))
    return { month, count: inMonth.length, totalCents: sumCents(inMonth) }
  })
}

export function summarizeSpending(approved: readonly ApprovedRequest[]): SpendingReport {
  const first = approved[0]
  const last = approved.at(-1)
  const months =
    first && last
      ? listMonths(first.approvedAt.slice(0, 7), last.approvedAt.slice(0, 7))
      : []
  const departmentIds = [...new Set(approved.map(({ request }) => request.departmentId))]

  return {
    totalCents: sumCents(approved),
    count: approved.length,
    averageApprovalHours: averageApprovalHours(approved),
    byDepartment: departmentIds
      .map((departmentId) => {
        const own = approved.filter(
          ({ request }) => request.departmentId === departmentId,
        )
        return { departmentId, count: own.length, totalCents: sumCents(own) }
      })
      .toSorted((a, b) => b.totalCents - a.totalCents),
    byMonth: spendingByMonth(approved, months),
  }
}
