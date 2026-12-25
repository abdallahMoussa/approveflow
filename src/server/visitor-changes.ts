import { brotliCompressSync, brotliDecompressSync } from 'node:zlib'
import { readSignedValue, signValue } from './signed-value'
import type { PurchaseRequest } from '@/domain/types'

/**
 * What one visitor changed. For a demo request this holds only the fields that differ
 * and the new activity. For a request the visitor created, it holds everything.
 */
export type RequestChange = Partial<PurchaseRequest> & { id: string }

export type VisitorChanges = {
  /** The date the demo data was built for, so it does not move while in use. */
  baseDate: string
  requests: RequestChange[]
}

/** Changing the stored format needs a new version. Old cookies are then ignored. */
const VERSION = 'v1:'

/** Browsers allow about 4 KB per cookie, so the value is split over two of them. */
const CHUNK_SIZE = 3800
export const MAX_CHUNKS = 2

export class StorageFullError extends Error {}

/** Compressed and signed. The visitor cannot edit the result without breaking it. */
export function encodeChanges(changes: VisitorChanges, secret: string): string[] {
  const compressed = brotliCompressSync(JSON.stringify(changes)).toString('base64url')
  const value = signValue(VERSION + compressed, secret)
  const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, 'g')) ?? []
  if (chunks.length > MAX_CHUNKS) throw new StorageFullError()
  return chunks
}

export function decodeChanges(
  chunks: readonly string[],
  secret: string,
): VisitorChanges | null {
  const value = readSignedValue(chunks.join(''), secret)
  if (!value?.startsWith(VERSION)) return null
  const compressed = Buffer.from(value.slice(VERSION.length), 'base64url')
  // The signature proves that this server wrote the value, so its shape is known.
  return JSON.parse(brotliDecompressSync(compressed).toString()) as VisitorChanges
}

export function findChange(
  original: PurchaseRequest | undefined,
  updated: PurchaseRequest,
): RequestChange {
  if (!original) return updated

  const changedFields = Object.entries(updated).filter(
    ([key, value]) =>
      JSON.stringify(value) !== JSON.stringify(original[key as keyof PurchaseRequest]),
  )
  return {
    ...Object.fromEntries(changedFields),
    id: updated.id,
    activity: updated.activity.slice(original.activity.length),
  }
}

export function applyChange(
  original: PurchaseRequest,
  change: RequestChange,
): PurchaseRequest {
  return {
    ...original,
    ...change,
    activity: [...original.activity, ...(change.activity ?? [])],
  }
}
