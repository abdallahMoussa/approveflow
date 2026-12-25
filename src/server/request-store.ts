import { applyChange, findChange, type VisitorChanges } from './visitor-changes'
import type { PurchaseRequest } from '@/domain/types'

/** The demo requests together with the changes of one visitor. */
export type RequestStore = {
  all(): PurchaseRequest[]
  find(id: string): PurchaseRequest | null
  nextId(): string
  save(request: PurchaseRequest): void
  reset(): void
}

type StoreOptions = {
  seed: readonly PurchaseRequest[]
  baseDate: string
  changes: VisitorChanges | null
  /** Throws when the changes do not fit. The store then keeps its old state. */
  persist: (changes: VisitorChanges | null) => void
}

export function createRequestStore({
  seed,
  baseDate,
  changes,
  persist,
}: StoreOptions): RequestStore {
  const seedById = new Map(seed.map((request) => [request.id, request]))
  let current = new Map(seedById)

  for (const change of changes?.requests ?? []) {
    const original = seedById.get(change.id)
    current.set(
      change.id,
      original ? applyChange(original, change) : (change as PurchaseRequest),
    )
  }

  return {
    all: () => [...current.values()],
    find: (id) => current.get(id) ?? null,
    nextId: () => {
      const numbers = [...current.keys()].map((id) => Number(id.replace('PR-', '')))
      return `PR-${Math.max(...numbers) + 1}`
    },
    save(request) {
      const next = new Map(current).set(request.id, request)
      const changed = [...next.values()].filter((item) => item !== seedById.get(item.id))
      persist({
        baseDate,
        requests: changed.map((item) => findChange(seedById.get(item.id), item)),
      })
      current = next
    },
    reset() {
      persist(null)
      current = new Map(seedById)
    },
  }
}
