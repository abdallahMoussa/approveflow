'use client'

import { useQuery } from '@apollo/client/react'
import { Download } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { MonthlySpending } from './monthly-spending'
import { SpendingReportQuery } from './queries'
import { SpendingTable } from './spending-table'
import { LazyBarChart } from '@/components/charts/lazy-bar-chart'
import { Button, buttonStyles } from '@/components/ui/button'
import { DateField } from '@/components/ui/date-field'
import { QueryError } from '@/components/ui/query-error'
import { Skeleton } from '@/components/ui/skeleton'
import { StatTile } from '@/components/ui/stat-tile'
import type { SpendingReportQuery as Report } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

/** The dates live in the URL, like the filters of the requests list. */
function updatePeriod(changes: { from?: string; to?: string }) {
  const params = new URLSearchParams(window.location.search)
  for (const [name, value] of Object.entries(changes)) {
    if (value) params.set(name, value)
    else params.delete(name)
  }
  const query = params.toString()
  window.history.pushState(null, '', query ? `?${query}` : window.location.pathname)
}

export function SpendingReport() {
  const { reports: text } = useI18n().messages
  const params = useSearchParams()
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  const { data, previousData, error, loading, refetch } = useQuery(SpendingReportQuery, {
    variables: { period: { from: from || null, to: to || null } },
    fetchPolicy: 'cache-and-network',
  })
  const report = (data ?? (loading ? previousData : undefined))?.spendingReport

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-end gap-4 rounded-lg border border-line bg-surface p-4">
        <DateField
          id="from"
          label={text.from}
          value={from}
          max={to}
          onChange={(value) => updatePeriod({ from: value })}
        />
        <DateField
          id="to"
          label={text.to}
          value={to}
          min={from}
          onChange={(value) => updatePeriod({ to: value })}
        />
        {(from || to) && (
          <Button variant="secondary" onClick={() => updatePeriod({ from: '', to: '' })}>
            {text.clear}
          </Button>
        )}
        {/* The file uses the same dates and the same filter code as this page. */}
        <a
          href={`/api/reports/export?${new URLSearchParams({ from, to }).toString()}`}
          download
          className={`${buttonStyles('primary')} sm:ms-auto`}
        >
          <Download aria-hidden className="size-4" />
          {text.export}
        </a>
      </div>

      {!report && !error && <Skeleton label={text.loading} rows={8} />}
      {!report && error && <QueryError error={error} onRetry={() => void refetch()} />}
      {report && (
        <div aria-busy={loading} className={data ? undefined : 'opacity-60'}>
          {report.count === 0 ? (
            <div className="rounded-lg border border-line bg-surface p-6">
              <h2 className="font-semibold">{text.emptyHeading}</h2>
              <p className="mt-1 text-sm text-ink-muted">{text.emptyBody}</p>
            </div>
          ) : (
            <Results report={report} />
          )}
        </div>
      )}
    </div>
  )
}

function Results({ report }: { report: Report['spendingReport'] }) {
  const { messages, format } = useI18n()
  const text = messages.reports
  const { averageApprovalHours } = report

  return (
    <div className="space-y-6">
      <dl className="grid gap-4 sm:grid-cols-3">
        <StatTile label={text.total} value={format.money(report.totalCents)} />
        <StatTile label={text.count} value={format.number(report.count)} />
        <StatTile
          label={text.averageTime}
          value={
            averageApprovalHours === null || averageApprovalHours === undefined
              ? text.noTime
              : format.duration(averageApprovalHours)
          }
        />
      </dl>

      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="mb-4 font-semibold">{text.byDepartment}</h2>
        <div className="grid items-center gap-6 lg:grid-cols-2">
          <LazyBarChart
            direction="rows"
            points={report.byDepartment.map(({ department, totalCents }) => ({
              label: department.name,
              name: department.name,
              cents: totalCents,
            }))}
          />
          <SpendingTable
            caption={text.byDepartment}
            nameHeading={text.department}
            rows={report.byDepartment.map(({ department, count, totalCents }) => ({
              key: department.id,
              name: department.name,
              count,
              totalCents,
            }))}
          />
        </div>
      </section>

      <MonthlySpending heading={text.byMonth} months={report.byMonth} />
    </div>
  )
}
