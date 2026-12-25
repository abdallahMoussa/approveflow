/** @jest-environment node */
import { randomBytes } from 'node:crypto'
import { createRequestStore } from './request-store'
import { buildSeedRequests } from './seed/requests'
import {
  decodeChanges,
  encodeChanges,
  StorageFullError,
  type VisitorChanges,
} from './visitor-changes'
import { DEMO_USERS, USERS } from './seed/directory'
import { addComment, createDraft } from '@/domain/request-actions'
import type { PurchaseRequest } from '@/domain/types'

const SECRET = 'a-test-secret-that-is-long-enough-to-use'
const BASE_DATE = '2026-06-15'
const seed = buildSeedRequests(BASE_DATE)
const action = { actor: DEMO_USERS.employee, users: USERS, now: '2026-06-15T10:00:00Z' }

/** A store that writes to a variable in place of the cookies. */
function openStore(cookies: { chunks: string[] }) {
  return createRequestStore({
    seed,
    baseDate: BASE_DATE,
    changes: decodeChanges(cookies.chunks, SECRET),
    persist: (changes) => {
      cookies.chunks = changes ? encodeChanges(changes, SECRET) : []
    },
  })
}

function findOwn(store: { all(): PurchaseRequest[] }): PurchaseRequest {
  const own = store
    .all()
    .find((request) => request.requesterId === 'user-maya' && request.status !== 'draft')
  if (!own) throw new Error('Maya has no submitted request')
  return own
}

function newDraft(id: string, reason = 'Reason') {
  const { departmentId, items, supplier } = findOwn({ all: () => seed })
  return createDraft(
    id,
    {
      title: 'New',
      departmentId,
      neededBy: null,
      reason,
      items,
      supplier,
      attachmentName: null,
    },
    action,
  )
}

describe('visitor changes', () => {
  it('brings back changed and new requests in the next call', () => {
    const cookies = { chunks: [] }
    const store = openStore(cookies)
    const commented = addComment(findOwn(store), 'Any news?', action)
    const draft = newDraft(store.nextId())
    store.save(commented)
    store.save(draft)

    const next = openStore(cookies)
    expect(next.find(commented.id)).toEqual(commented)
    expect(next.find(draft.id)).toEqual(draft)
    expect(next.all()).toHaveLength(61)
    expect(next.nextId()).toBe('PR-1062')
  })

  it('keeps visitors apart', () => {
    const store = openStore({ chunks: [] })
    store.save(newDraft(store.nextId()))
    expect(openStore({ chunks: [] }).all()).toHaveLength(60)
  })

  it('goes back to the demo data on reset', () => {
    const cookies = { chunks: [] as string[] }
    const store = openStore(cookies)
    store.save(newDraft(store.nextId()))
    store.reset()
    expect(cookies.chunks).toEqual([])
    expect(store.all()).toEqual(seed)
  })

  it('ignores a changed cookie', () => {
    const changes: VisitorChanges = { baseDate: BASE_DATE, requests: [] }
    const [value = ''] = encodeChanges(changes, SECRET)
    expect(decodeChanges([value], SECRET)).toEqual(changes)
    expect(decodeChanges([`${value.slice(0, 5)}x${value.slice(6)}`], SECRET)).toBeNull()
    expect(decodeChanges([value], 'another-secret')).toBeNull()
  })

  it('refuses a change that does not fit and keeps the earlier ones', () => {
    const cookies = { chunks: [] as string[] }
    const store = openStore(cookies)
    // Random text cannot be compressed, so this fills the space quickly.
    const fill = () => {
      for (let count = 0; count < 100; count += 1) {
        store.save(newDraft(store.nextId(), randomBytes(200).toString('hex')))
      }
    }
    expect(fill).toThrow(StorageFullError)
    expect(cookies.chunks.every((chunk) => chunk.length <= 3800)).toBe(true)
    expect(openStore(cookies).all()).toEqual(store.all())
    expect(store.all().length).toBeGreaterThan(60)
  })
})
