'use client'

import { SpendingTable } from './spending-table'
import { LazyBarChart } from '@/components/charts/lazy-bar-chart'
import { useI18n } from '@/i18n/provider'

/** The chart of spending by month, used by the dashboard and the reports. */
export function MonthlySpending({
  heading,
  months,
}: {
  heading: string
  months: { month: string; count: number; totalCents: number }[]
}) {
  const { messages, format } = useI18n()
  const text = messages.reports

  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="mb-4 font-semibold">{heading}</h2>
      <LazyBarChart
        direction="columns"
        points={months.map(({ month, totalCents }) => ({
          label: format.shortMonth(month),
          name: format.month(month),
          cents: totalCents,
        }))}
      />
      <details className="mt-3 text-sm">
        <summary className="w-fit cursor-pointer rounded-sm py-1 font-medium text-accent">
          {text.showTable}
        </summary>
        <SpendingTable
          caption={heading}
          nameHeading={text.month}
          rows={months.map((row) => ({
            ...row,
            key: row.month,
            name: format.month(row.month),
          }))}
        />
      </details>
    </section>
  )
}
