'use client'

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import Link from 'next/link'
import { StatusBadge } from './status-badge'
import type { RequestSort } from '@/domain/request-query'
import type { RequestListQuery } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

export type RequestSummary = RequestListQuery['requests']['items'][number]

const CELL = 'px-4 py-3 text-start'

/** For wide screens. */
export function RequestTable({
  requests,
  sort,
  onSort,
}: {
  requests: RequestSummary[]
  sort: RequestSort
  onSort: (sort: RequestSort) => void
}) {
  const { messages, format } = useI18n()
  const fields = messages.requestFields

  const sortable = (field: RequestSort['field'], label: string) => (
    <SortableHeader field={field} label={label} sort={sort} onSort={onSort} />
  )

  return (
    <div className="hidden overflow-x-auto rounded-lg border border-line bg-surface md:block">
      <table className="w-full text-sm">
        <caption className="sr-only">{messages.requestList.title}</caption>
        <thead className="border-b border-line text-ink-muted">
          <tr>
            {sortable('title', fields.title)}
            <th scope="col" className={`${CELL} font-medium`}>
              {fields.requester}
            </th>
            <th scope="col" className={`${CELL} hidden font-medium lg:table-cell`}>
              {fields.department}
            </th>
            {sortable('created_at', fields.createdAt)}
            {sortable('total', fields.total)}
            <th scope="col" className={`${CELL} font-medium`}>
              {fields.status}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {requests.map((request) => (
            <tr key={request.id} className="hover:bg-canvas">
              <td className={CELL}>
                <Link
                  href={`/requests/${request.id}`}
                  className="font-medium text-accent hover:underline"
                >
                  {request.title}
                </Link>
                <span className="block text-ink-muted">{request.id}</span>
              </td>
              <td className={CELL}>{request.requester.name}</td>
              <td className={`${CELL} hidden lg:table-cell`}>
                {request.department.name}
              </td>
              <td className={`${CELL} whitespace-nowrap`}>
                {format.day(request.createdAt)}
              </td>
              <td className={`${CELL} whitespace-nowrap tabular-nums`}>
                {format.money(request.totalCents)}
              </td>
              <td className={CELL}>
                <StatusBadge status={request.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SortableHeader({
  field,
  label,
  sort,
  onSort,
}: {
  field: RequestSort['field']
  label: string
  sort: RequestSort
  onSort: (sort: RequestSort) => void
}) {
  const isActive = sort.field === field
  const isAscending = sort.direction === 'asc'
  const Icon = !isActive ? ArrowUpDown : isAscending ? ArrowUp : ArrowDown

  return (
    <th
      scope="col"
      aria-sort={!isActive ? undefined : isAscending ? 'ascending' : 'descending'}
      className="px-2 text-start font-medium"
    >
      <button
        type="button"
        onClick={() =>
          onSort({ field, direction: isActive && !isAscending ? 'asc' : 'desc' })
        }
        className="inline-flex min-h-11 items-center gap-1 rounded px-2 hover:text-ink"
      >
        {label}
        <Icon aria-hidden className="size-3.5" />
      </button>
    </th>
  )
}
