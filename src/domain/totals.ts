import type { LineItem } from './types'

type PricedItem = Pick<LineItem, 'quantity' | 'unitPriceCents'>

export function lineTotalCents(item: PricedItem): number {
  return item.quantity * item.unitPriceCents
}

export function requestTotalCents(items: readonly PricedItem[]): number {
  return items.reduce((total, item) => total + lineTotalCents(item), 0)
}
