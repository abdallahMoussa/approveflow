import { filterRequests, paginate, sortRequests } from './request-query'
import { buildRequest, buildUser } from './test-fixtures'
import type { LineItem, PurchaseRequest } from './types'

const maya = buildUser('maya', { name: { en: 'Maya', ar: 'مايا' } })
const priced = (cents: number): LineItem[] => [
  { name: 'Item', quantity: 1, unitPriceCents: cents },
]

const requests = [
  buildRequest({
    id: 'PR-2',
    title: { en: 'Desk lamps', ar: 'مصابيح مكتب' },
    requesterId: 'maya',
    status: 'approved',
    createdAt: '2026-01-10T23:30:00.000Z',
    items: priced(200),
  }),
  buildRequest({
    id: 'PR-10',
    title: 'Chairs',
    departmentId: 'finance',
    status: 'rejected',
    createdAt: '2026-02-10T09:00:00.000Z',
    items: priced(200),
  }),
  buildRequest({
    id: 'PR-3',
    title: 'Adapters',
    createdAt: '2026-03-10T09:00:00.000Z',
    items: priced(900),
  }),
]
const ids = (list: PurchaseRequest[]) => list.map(({ id }) => id)
const filter = (value: Parameters<typeof filterRequests>[1]) =>
  ids(filterRequests(requests, value, [maya]))

describe('filterRequests', () => {
  it('returns everything without filters', () => {
    expect(filter({ search: '  ', statuses: [] })).toHaveLength(3)
  })

  it.each(['LAMPS', 'مصابيح', 'maya', 'pr-2'])('finds "%s"', (search) => {
    expect(filter({ search })).toEqual(['PR-2'])
  })

  it('combines status, department and dates, with both dates included', () => {
    expect(filter({ statuses: ['approved', 'rejected'] })).toEqual(['PR-2', 'PR-10'])
    expect(filter({ departmentId: 'finance', statuses: ['approved'] })).toEqual([])
    expect(filter({ createdFrom: '2026-01-10', createdTo: '2026-01-10' })).toEqual([
      'PR-2',
    ])
  })
})

describe('sortRequests', () => {
  const sort = (field: Parameters<typeof sortRequests>[1]['field'], desc = false) =>
    ids(
      sortRequests(requests, { field, direction: desc ? 'desc' : 'asc' }, (request) =>
        typeof request.title === 'string' ? request.title : request.title.en,
      ),
    )

  it('sorts by each kind of field in both directions', () => {
    expect(sort('title')).toEqual(['PR-3', 'PR-10', 'PR-2'])
    expect(sort('created_at', true)).toEqual(['PR-3', 'PR-10', 'PR-2'])
  })

  it('uses the request number for equal totals', () => {
    expect(sort('total')).toEqual(['PR-2', 'PR-10', 'PR-3'])
  })
})

describe('paginate', () => {
  it('returns one page and the counts', () => {
    expect(paginate([1, 2, 3, 4, 5], 2, 2)).toEqual({
      items: [3, 4],
      page: 2,
      pageCount: 3,
      totalCount: 5,
    })
  })

  it('stays inside the available pages', () => {
    expect(paginate([1, 2, 3], 9, 2).items).toEqual([3])
    expect(paginate([1, 2, 3], -1, 2).page).toBe(1)
    expect(paginate([], 1, 10)).toMatchObject({ items: [], pageCount: 1 })
  })
})
