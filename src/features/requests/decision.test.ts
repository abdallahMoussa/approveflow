import { predictDecision } from './decision'
import { PENDING_REQUEST } from './test-request'

const NOW = '2026-06-02T10:00:00.000Z'
const states = (request: ReturnType<typeof predictDecision>) =>
  request.approvalProgress.map(({ state }) => state)

describe('predictDecision', () => {
  it('passes a large request on to the admin', () => {
    const predicted = predictDecision(PENDING_REQUEST, 'approve', null, NOW)
    expect(predicted.status).toBe('pending_admin')
    expect(predicted.currentApprover?.id).toBe('ines')
    expect(states(predicted)).toEqual(['approved', 'current'])
    expect(predicted.activity.at(-1)).toMatchObject({
      type: 'approved',
      at: NOW,
      actor: { id: 'tomas' },
    })
  })

  it('finishes the request at the last step', () => {
    const small = {
      ...PENDING_REQUEST,
      approvalProgress: PENDING_REQUEST.approvalProgress.slice(0, 1),
    }
    const predicted = predictDecision(small, 'approve', null, NOW)
    expect(predicted.status).toBe('approved')
    expect(predicted.currentApprover).toBeNull()
  })

  it('stops the route on a rejection and keeps the reason', () => {
    const predicted = predictDecision(PENDING_REQUEST, 'reject', 'No budget', NOW)
    expect(predicted.status).toBe('rejected')
    expect(states(predicted)).toEqual(['rejected', 'not_reached'])
    expect(predicted.activity.at(-1)?.note).toBe('No budget')
    expect(predicted.allowedActions).toEqual(['comment'])
  })
})
