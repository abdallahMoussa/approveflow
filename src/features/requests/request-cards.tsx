'use client'

import Link from 'next/link'
import type { RequestSummary } from './request-table'
import { StatusBadge } from './status-badge'
import { useI18n } from '@/i18n/provider'

/** For small screens, where a table would need sideways scrolling. */
export function RequestCards({ requests }: { requests: RequestSummary[] }) {
  const { format } = useI18n()

  return (
    <ul className="space-y-3 md:hidden">
      {requests.map((request) => (
        <li
          key={request.id}
          className="relative rounded-lg border border-line bg-surface p-4 text-sm"
        >
          <div className="flex items-start justify-between gap-3">
            {/* The link covers the whole card, but its name is only the title. */}
            <Link
              href={`/requests/${request.id}`}
              className="text-base font-medium text-accent after:absolute after:inset-0"
            >
              {request.title}
            </Link>
            <span className="font-medium whitespace-nowrap tabular-nums">
              {format.money(request.totalCents)}
            </span>
          </div>
          <p className="mt-1 text-ink-muted">
            {request.id} · {request.requester.name} · {request.department.name}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <StatusBadge status={request.status} />
            <span className="text-ink-muted">{format.day(request.createdAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
