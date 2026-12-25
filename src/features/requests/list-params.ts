import { SORT_FIELDS, type RequestSort } from '@/domain/request-query'
import { REQUEST_STATUSES, type RequestStatus } from '@/domain/types'
import type { RequestListQueryVariables } from '@/graphql/generated/graphql'

/** Everything the visitor chose on the list page. The URL is the only place it lives. */
export type ListParams = {
  search: string
  status: RequestStatus | ''
  department: string
  from: string
  to: string
  sort: RequestSort
  page: number
}

const DEFAULT_SORT: RequestSort = { field: 'created_at', direction: 'desc' }
const DATE = /^\d{4}-\d{2}-\d{2}$/

export function sortKey({ field, direction }: RequestSort) {
  return `${field}_${direction}` as const
}

export function parseSort(key: string | null): RequestSort {
  for (const field of SORT_FIELDS) {
    for (const direction of ['asc', 'desc'] as const) {
      if (sortKey({ field, direction }) === key) return { field, direction }
    }
  }
  return DEFAULT_SORT
}

/** A shared link can be old or typed by hand, so unknown values are ignored. */
export function parseListParams(params: URLSearchParams): ListParams {
  const date = (name: string) => {
    const value = params.get(name) ?? ''
    return DATE.test(value) ? value : ''
  }
  const page = Number(params.get('page'))

  return {
    search: params.get('search') ?? '',
    status: REQUEST_STATUSES.find((status) => status === params.get('status')) ?? '',
    department: params.get('department') ?? '',
    from: date('from'),
    to: date('to'),
    sort: parseSort(params.get('sort')),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** Leaves out the default values, which keeps shared links short. */
export function toQueryString(params: ListParams): string {
  const sort = sortKey(params.sort)
  const values = {
    search: params.search.trim(),
    status: params.status,
    department: params.department,
    from: params.from,
    to: params.to,
    sort: sort === sortKey(DEFAULT_SORT) ? '' : sort,
    page: params.page === 1 ? '' : String(params.page),
  }
  return new URLSearchParams(
    Object.entries(values).filter(([, value]) => value !== ''),
  ).toString()
}

export function hasFilters(params: ListParams): boolean {
  const { search, status, department, from, to } = params
  return [search.trim(), status, department, from, to].some((value) => value !== '')
}

export function toQueryVariables(params: ListParams): RequestListQueryVariables {
  return {
    filter: {
      search: params.search.trim() || null,
      statuses: params.status ? [params.status] : null,
      departmentId: params.department || null,
      createdFrom: params.from || null,
      createdTo: params.to || null,
    },
    sort: params.sort,
    page: params.page,
  }
}
