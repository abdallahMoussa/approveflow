/** @jest-environment node */
import { DEPARTMENTS, DEMO_USERS, USERS } from './directory'
import { buildSeedRequests } from './requests'
import { getAllowedActions } from '@/domain/permissions'
import { REQUEST_STATUSES } from '@/domain/types'

const requests = buildSeedRequests('2026-06-15')

describe('seed data', () => {
  it('has 12 users, 5 departments and 60 requests with unique numbers', () => {
    expect(USERS).toHaveLength(12)
    expect(DEPARTMENTS).toHaveLength(5)
    expect(new Set(requests.map(({ id }) => id)).size).toBe(60)
  })

  it('stays within the 12 months before the base date', () => {
    const times = requests.flatMap(({ activity }) => activity.map(({ at }) => at))
    expect(times.every((at) => at >= '2025-06-15' && at < '2026-06-15')).toBe(true)
  })

  it('keeps the history of each request in order', () => {
    for (const { activity } of requests) {
      const times = activity.map(({ at }) => at)
      expect(times).toEqual(times.toSorted())
    }
  })

  it('has every status', () => {
    expect(new Set(requests.map(({ status }) => status))).toEqual(
      new Set(REQUEST_STATUSES),
    )
  })

  it('gives the demo manager and the demo admin something to approve', () => {
    for (const user of [DEMO_USERS.manager, DEMO_USERS.admin]) {
      const waiting = requests.filter((request) =>
        getAllowedActions(user, request, USERS).includes('approve'),
      )
      expect(waiting.length).toBeGreaterThanOrEqual(3)
    }
  })
})
