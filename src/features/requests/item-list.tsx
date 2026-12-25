'use client'

import type { RequestDetailsFragment } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

export function ItemList({
  items,
  totalCents,
}: {
  items: RequestDetailsFragment['items']
  totalCents: number
}) {
  const { messages, format } = useI18n()
  const text = messages.requestDetails

  if (items.length === 0) {
    return <p className="mt-3 text-sm text-ink-muted">{text.noItems}</p>
  }

  return (
    <table className="mt-3 w-full text-sm">
      <thead className="border-b border-line text-ink-muted">
        <tr>
          <th scope="col" className="py-2 text-start font-medium">
            {text.itemName}
          </th>
          <th scope="col" className="px-2 py-2 text-end font-medium">
            {text.quantity}
          </th>
          <th scope="col" className="hidden px-2 py-2 text-end font-medium sm:table-cell">
            {text.unitPrice}
          </th>
          <th scope="col" className="py-2 text-end font-medium">
            {text.lineTotal}
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line tabular-nums">
        {items.map((item, index) => (
          // Items have no id and never change order on this page.
          <tr key={index}>
            <td className="py-3 break-words">{item.name}</td>
            <td className="px-2 py-3 text-end">{format.number(item.quantity)}</td>
            <td className="hidden px-2 py-3 text-end sm:table-cell">
              {format.money(item.unitPriceCents)}
            </td>
            <td className="py-3 text-end">{format.money(item.totalCents)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot className="border-t border-line font-semibold tabular-nums">
        <tr>
          <th scope="row" className="py-3 text-start">
            {messages.requestFields.total}
          </th>
          <td />
          <td className="hidden sm:table-cell" />
          <td className="py-3 text-end">{format.money(totalCents)}</td>
        </tr>
      </tfoot>
    </table>
  )
}
