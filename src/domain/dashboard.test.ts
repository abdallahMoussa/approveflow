import { buildDashboard } from './dashboard'
import { admin, buildRequest, employee, manager, team } from './test-fixtures'

const NOW = '2026-03-15T10:00:00.000Z'
const event = (id: string, at: string) => ({
  id,
  type: 'approved' as const,
  actorId: 'manager',
  at,
  note: null,
})

const requests = [
  buildRequest({ id: 'draft' }),
  buildRequest({
    id: 'pending',
    status: 'pending_manager',
    currentApproverId: 'manager',
  }),
  buildRequest({ id: 'returned', status: 'changes_requested' }),
  buildRequest({
    id: 'approved',
    status: 'approved',
    submittedAt: '2026-03-01T00:00:00.000Z',
    activity: [event('a', '2026-03-02T00:00:00.000Z')],
  }),
  buildRequest({
    id: 'other',
    requesterId: 'backup',
    status: 'approved',
    activity: [event('b', '2026-02-02T00:00:00.000Z')],
  }),
]
const forUser = (user: typeof employee) => buildDashboard(user, requests, team, NOW)
const waiting = (user: typeof employee) => forUser(user).waitingForMe.map(({ id }) => id)

describe('buildDashboard', () => {
  it('shows each person what waits for them', () => {
    expect(waiting(employee)).toEqual(['returned'])
    expect(waiting(manager)).toEqual(['pending'])
    expect(waiting(admin)).toEqual([])
  })

  it('counts only what the person may see', () => {
    expect(forUser(employee)).toMatchObject({
      draftCount: 1,
      pendingCount: 1,
      approvedThisMonthCents: 300_00,
      averageApprovalHours: 24,
    })
    expect(forUser(manager).draftCount).toBe(0)
    expect(forUser(employee).recentActivity.map(({ request }) => request.id)).toEqual([
      'approved',
    ])
  })

  it('has twelve months that end with this month', () => {
    const { spendingByMonth } = forUser(admin)
    expect(spendingByMonth).toHaveLength(12)
    expect(spendingByMonth[0]?.month).toBe('2025-04')
    expect(spendingByMonth.slice(-2)).toEqual([
      { month: '2026-02', count: 1, totalCents: 300_00 },
      { month: '2026-03', count: 1, totalCents: 300_00 },
    ])
  })
})
