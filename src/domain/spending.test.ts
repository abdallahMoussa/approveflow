import { findApproved, listMonths, summarizeSpending } from './spending'
import { buildRequest } from './test-fixtures'
import type { PurchaseRequest } from './types'

function approved(
  id: string,
  approvedAt: string,
  cents: number,
  overrides: Partial<PurchaseRequest> = {},
) {
  return buildRequest({
    id,
    status: 'approved',
    submittedAt: '2026-01-01T00:00:00.000Z',
    items: [{ name: 'Item', quantity: 1, unitPriceCents: cents }],
    activity: [{ id, type: 'approved', actorId: 'manager', at: approvedAt, note: null }],
    ...overrides,
  })
}

const requests = [
  approved('PR-3', '2026-03-10T00:00:00.000Z', 500, { departmentId: 'finance' }),
  approved('PR-1', '2026-01-02T00:00:00.000Z', 100),
  approved('PR-2', '2026-01-04T00:00:00.000Z', 200),
  // Approved by the manager only, so it is not spending yet.
  approved('PR-4', '2026-01-04T00:00:00.000Z', 900, { status: 'pending_admin' }),
]
const ids = (period: Parameters<typeof findApproved>[1]) =>
  findApproved(requests, period).map(({ request }) => request.id)

describe('findApproved', () => {
  it('returns only finished approvals, oldest first', () => {
    expect(ids({})).toEqual(['PR-1', 'PR-2', 'PR-3'])
  })

  it('includes both ends of the period', () => {
    expect(ids({ from: '2026-01-04', to: '2026-03-10' })).toEqual(['PR-2', 'PR-3'])
    expect(ids({ to: '2026-01-03' })).toEqual(['PR-1'])
  })
})

describe('summarizeSpending', () => {
  it('totals by department and by month, with empty months', () => {
    expect(summarizeSpending(findApproved(requests, { to: '2026-03-31' }))).toEqual({
      totalCents: 800,
      count: 3,
      // 1, 3 and 68 days.
      averageApprovalHours: 24 * 24,
      byDepartment: [
        { departmentId: 'finance', count: 1, totalCents: 500 },
        { departmentId: 'design', count: 2, totalCents: 300 },
      ],
      byMonth: [
        { month: '2026-01', count: 2, totalCents: 300 },
        { month: '2026-02', count: 0, totalCents: 0 },
        { month: '2026-03', count: 1, totalCents: 500 },
      ],
    })
  })

  it('handles a period without approvals', () => {
    expect(summarizeSpending([])).toEqual({
      totalCents: 0,
      count: 0,
      averageApprovalHours: null,
      byDepartment: [],
      byMonth: [],
    })
  })
})

it('lists months over the end of a year', () => {
  expect(listMonths('2025-11', '2026-02')).toEqual([
    '2025-11',
    '2025-12',
    '2026-01',
    '2026-02',
  ])
})
