import {
  addComment,
  approveRequest,
  cancelRequest,
  editRequest,
  rejectRequest,
  requestChanges,
  submitRequest,
} from './request-actions'
import { admin, buildRequest, employee, manager, team } from './test-fixtures'
import type { PurchaseRequest, RequestContent, User } from './types'

const by = (actor: User, now = '2026-01-05T10:00:00.000Z') => ({
  actor,
  users: team,
  now,
})
const priced = (cents: number) => [{ name: 'Item', quantity: 1, unitPriceCents: cents }]
const lastEvent = (request: PurchaseRequest) => request.activity.at(-1)

const content: RequestContent = {
  title: 'Changed',
  departmentId: 'design',
  neededBy: '2026-03-01',
  reason: 'A better reason',
  items: priced(100_00),
  supplier: 'Fjord Supply',
  attachmentName: null,
}

const submitted = submitRequest(buildRequest(), by(employee))
const large = submitRequest(buildRequest({ items: priced(5_000_01) }), by(employee))

describe('submit', () => {
  it('sends the request to the manager and records who, what and when', () => {
    expect(submitted).toMatchObject({
      status: 'pending_manager',
      currentApproverId: 'manager',
      submittedAt: '2026-01-05T10:00:00.000Z',
    })
    expect(lastEvent(submitted)).toMatchObject({
      type: 'submitted',
      actorId: 'employee',
      at: '2026-01-05T10:00:00.000Z',
    })
  })

  it('does not change the original request', () => {
    const draft = buildRequest()
    submitRequest(draft, by(employee))
    expect(draft).toEqual(buildRequest())
  })

  it('is refused for anyone but the owner, and twice', () => {
    expect(() => submitRequest(buildRequest(), by(manager))).toThrow('FORBIDDEN')
    expect(() => submitRequest(submitted, by(employee))).toThrow('FORBIDDEN')
  })
})

describe('approve', () => {
  it('finishes a request within the limit', () => {
    expect(approveRequest(submitted, by(manager))).toMatchObject({
      status: 'approved',
      currentApproverId: null,
    })
  })

  it('needs the manager and then the admin above the limit', () => {
    const afterManager = approveRequest(large, by(manager))
    expect(afterManager).toMatchObject({
      status: 'pending_admin',
      currentApproverId: 'admin',
    })
    expect(approveRequest(afterManager, by(admin)).status).toBe('approved')
  })

  it('does not let the admin or the requester approve in place of the manager', () => {
    expect(() => approveRequest(large, by(admin))).toThrow('FORBIDDEN')
    expect(() => approveRequest(submitted, by(employee))).toThrow('FORBIDDEN')
  })

  it('does not let the manager give both approvals', () => {
    const afterManager = approveRequest(large, by(manager))
    expect(() => approveRequest(afterManager, by(manager))).toThrow('FORBIDDEN')
  })
})

describe('reject and request changes', () => {
  it.each([rejectRequest, requestChanges])('%p needs a reason', (action) => {
    expect(() => action(submitted, '', by(manager))).toThrow('REASON_REQUIRED')
    expect(() => action(submitted, '   ', by(manager))).toThrow('REASON_REQUIRED')
    expect(() => action(submitted, 'x'.repeat(501), by(manager))).toThrow('TEXT_TOO_LONG')
  })

  it('keeps the reason', () => {
    const rejected = rejectRequest(submitted, '  Too expensive ', by(manager))
    expect(rejected.status).toBe('rejected')
    expect(lastEvent(rejected)?.note).toBe('Too expensive')
  })

  it('starts the approvals again after changes', () => {
    const afterManager = approveRequest(large, by(manager))
    const returned = requestChanges(afterManager, 'Add a quote', by(admin))
    const edited = editRequest(
      returned,
      { ...content, items: priced(6_000_00) },
      by(employee),
    )
    const again = submitRequest(edited, by(employee))

    expect(returned).toMatchObject({
      status: 'changes_requested',
      currentApproverId: null,
    })
    expect(again).toMatchObject({
      status: 'pending_manager',
      currentApproverId: 'manager',
    })
  })
})

describe('edit', () => {
  it('changes a draft without recording it', () => {
    const edited = editRequest(buildRequest(), content, by(employee))
    expect(edited.title).toBe('Changed')
    expect(edited.activity).toHaveLength(0)
  })

  it('is recorded once other people have seen the request', () => {
    const returned = requestChanges(submitted, 'Fix the title', by(manager))
    expect(lastEvent(editRequest(returned, content, by(employee)))?.type).toBe('edited')
  })

  it('is refused while the request is pending', () => {
    expect(() => editRequest(submitted, content, by(employee))).toThrow('FORBIDDEN')
  })
})

describe('cancel and comment', () => {
  it('lets the owner cancel while pending, but not after approval', () => {
    expect(cancelRequest(submitted, by(employee)).status).toBe('cancelled')
    const approved = approveRequest(submitted, by(manager))
    expect(() => cancelRequest(approved, by(employee))).toThrow('FORBIDDEN')
  })

  it('adds a comment without changing the status', () => {
    const commented = addComment(submitted, 'Any news?', by(employee))
    expect(commented.status).toBe('pending_manager')
    expect(lastEvent(commented)).toMatchObject({ type: 'commented', note: 'Any news?' })
    expect(() => addComment(submitted, ' ', by(employee))).toThrow('COMMENT_REQUIRED')
  })
})
