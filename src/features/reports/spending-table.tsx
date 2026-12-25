'use client'

import { useI18n } from '@/i18n/provider'

export type SpendingRow = { key: string; name: string; count: number; totalCents: number }

/** The numbers behind a chart. */
export function SpendingTable({
  caption,
  nameHeading,
  rows,
}: {
  caption: string
  nameHeading: string
  rows: SpendingRow[]
}) {
  const { messages, format } = useI18n()
  const { requests, spending } = messages.reports

  return (
    <table className="mt-3 w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="border-b border-line text-ink-muted">
        <tr>
          <th scope="col" className="py-2 text-start font-medium">
            {nameHeading}
          </th>
          <th scope="col" className="px-2 py-2 text-end font-medium">
            {requests}
          </th>
          <th scope="col" className="py-2 text-end font-medium">
            {spending}
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line tabular-nums">
        {rows.map(({ key, name, count, totalCents }) => (
          <tr key={key}>
            <th scope="row" className="py-2 text-start font-normal">
              {name}
            </th>
            <td className="px-2 py-2 text-end">{format.number(count)}</td>
            <td className="py-2 text-end">{format.money(totalCents)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
