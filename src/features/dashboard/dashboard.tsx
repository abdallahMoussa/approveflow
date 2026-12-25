'use client'

import { useQuery } from '@apollo/client/react'
import Link from 'next/link'
import { DashboardQuery } from './queries'
import { QueryError } from '@/components/ui/query-error'
import { Skeleton } from '@/components/ui/skeleton'
import { StatTile } from '@/components/ui/stat-tile'
import type { Role } from '@/domain/roles'
import { MonthlySpending } from '@/features/reports/monthly-spending'
import { StatusBadge } from '@/features/requests/status-badge'
import type { DashboardQuery as Data } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

type DashboardData = Data['dashboard']

export function Dashboard({ role }: { role: Role }) {
  const { dashboard: text } = useI18n().messages
  const { data, error, refetch } = useQuery(DashboardQuery, {
    fetchPolicy: 'cache-and-network',
  })

  if (!data) {
    return (
      <div className="mt-6">
        {error ? (
          <QueryError error={error} onRetry={() => void refetch()} />
        ) : (
          <Skeleton label={text.loading} rows={10} />
        )}
      </div>
    )
  }

  const { dashboard } = data
  return (
    <div className="mt-6 space-y-6">
      <Summary dashboard={dashboard} role={role} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <WaitingForMe requests={dashboard.waitingForMe} />
        <RecentActivity activity={dashboard.recentActivity} />
      </div>
      <MonthlySpending
        heading={text.spendingHeading}
        months={dashboard.spendingByMonth}
      />
    </div>
  )
}

/** Employees follow their own requests. Approvers need the queue and its speed. */
function Summary({ dashboard, role }: { dashboard: DashboardData; role: Role }) {
  const { messages, format } = useI18n()
  const text = messages.dashboard
  const hours = dashboard.averageApprovalHours

  return (
    <section aria-label={text.summary}>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {role !== 'employee' && (
          <StatTile
            label={text.waitingCount}
            value={format.number(dashboard.waitingForMeCount)}
          />
        )}
        <StatTile label={text.pending} value={format.number(dashboard.pendingCount)} />
        {role === 'employee' && (
          <>
            <StatTile
              label={text.changesRequested}
              value={format.number(dashboard.changesRequestedCount)}
            />
            <StatTile label={text.drafts} value={format.number(dashboard.draftCount)} />
          </>
        )}
        <StatTile
          label={text.approvedThisMonth}
          value={format.money(dashboard.approvedThisMonthCents)}
        />
        {role !== 'employee' && (
          <StatTile
            label={text.averageTime}
            value={
              typeof hours === 'number' ? format.duration(hours) : messages.reports.noTime
            }
          />
        )}
      </dl>
    </section>
  )
}

function WaitingForMe({ requests }: { requests: DashboardData['waitingForMe'] }) {
  const { messages, format } = useI18n()
  const text = messages.dashboard

  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="font-semibold">{text.waitingHeading}</h2>
      {requests.length === 0 && (
        <p className="mt-3 text-sm text-ink-muted">{text.waitingEmpty}</p>
      )}
      <ul className="mt-1 divide-y divide-line">
        {requests.map((request) => (
          <li
            key={request.id}
            className="flex flex-wrap justify-between gap-3 py-3 text-sm"
          >
            <div>
              <Link
                href={`/requests/${request.id}`}
                className="font-medium text-accent hover:underline"
              >
                {request.title}
              </Link>
              <p className="text-ink-muted">
                {request.requester.name} · {format.money(request.totalCents)}
              </p>
            </div>
            <div>
              <StatusBadge status={request.status} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function RecentActivity({ activity }: { activity: DashboardData['recentActivity'] }) {
  const { messages, format } = useI18n()
  const text = messages.dashboard

  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="font-semibold">{text.activityHeading}</h2>
      {activity.length === 0 && (
        <p className="mt-3 text-sm text-ink-muted">{text.activityEmpty}</p>
      )}
      <ul className="mt-1 divide-y divide-line">
        {activity.map(({ event, request }) => (
          <li key={event.id} className="py-3 text-sm">
            <span className="font-medium">
              {messages.requestDetails.activityTypes[event.type]}
            </span>
            {' · '}
            <Link
              href={`/requests/${request.id}`}
              className="text-accent hover:underline"
            >
              {request.title}
            </Link>
            <p className="text-ink-muted">
              {event.actor.name} ·{' '}
              <time dateTime={event.at}>{format.dayAndTime(event.at)}</time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
