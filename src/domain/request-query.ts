import { requestTotalCents } from './totals'
import type { ContentText, PurchaseRequest, RequestStatus, User } from './types'

export type RequestFilter = {
  search?: string | null
  statuses?: readonly RequestStatus[] | null
  departmentId?: string | null
  /** Calendar dates, YYYY-MM-DD. Both ends are included. */
  createdFrom?: string | null
  createdTo?: string | null
}

export const SORT_FIELDS = ['created_at', 'needed_by', 'total', 'title'] as const

export type RequestSort = {
  field: (typeof SORT_FIELDS)[number]
  direction: 'asc' | 'desc'
}

export type Page<T> = { items: T[]; page: number; pageCount: number; totalCount: number }

function everyLanguage(text: ContentText): string[] {
  return typeof text === 'string' ? [text] : Object.values(text)
}

export function filterRequests(
  requests: readonly PurchaseRequest[],
  filter: RequestFilter,
  users: readonly User[],
): PurchaseRequest[] {
  const search = filter.search?.trim().toLowerCase()

  return requests.filter((request) => {
    const createdOn = request.createdAt.slice(0, 10)
    if (filter.statuses?.length && !filter.statuses.includes(request.status)) return false
    if (filter.departmentId && request.departmentId !== filter.departmentId) return false
    if (filter.createdFrom && createdOn < filter.createdFrom) return false
    if (filter.createdTo && createdOn > filter.createdTo) return false
    if (!search) return true

    const requester = users.find(({ id }) => id === request.requesterId)
    const searchable = [
      request.id,
      ...everyLanguage(request.title),
      ...everyLanguage(request.supplier),
      ...(requester ? everyLanguage(requester.name) : []),
    ]
    return searchable.some((text) => text.toLowerCase().includes(search))
  })
}

export function sortRequests(
  requests: readonly PurchaseRequest[],
  { field, direction }: RequestSort,
  titleOf: (request: PurchaseRequest) => string,
): PurchaseRequest[] {
  const compare = {
    created_at: byText((request) => request.createdAt),
    needed_by: byText((request) => request.neededBy ?? ''),
    title: (a: PurchaseRequest, b: PurchaseRequest) =>
      titleOf(a).localeCompare(titleOf(b)),
    total: (a: PurchaseRequest, b: PurchaseRequest) =>
      requestTotalCents(a.items) - requestTotalCents(b.items),
  }[field]

  const sign = direction === 'asc' ? 1 : -1
  // The id decides ties, so a request never appears on two pages.
  return requests.toSorted(
    (a, b) => sign * (compare(a, b) || a.id.localeCompare(b.id, 'en', { numeric: true })),
  )
}

function byText(read: (request: PurchaseRequest) => string) {
  return (a: PurchaseRequest, b: PurchaseRequest) =>
    read(a) < read(b) ? -1 : read(a) > read(b) ? 1 : 0
}

export function paginate<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number,
): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  // An old link can point past the last page after the filters change.
  const page = Math.min(Math.max(1, requestedPage), pageCount)
  const start = (page - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page,
    pageCount,
    totalCount: items.length,
  }
}
