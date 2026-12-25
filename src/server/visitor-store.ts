import { cookies } from 'next/headers'
import { createRequestStore, type RequestStore } from './request-store'
import { getSecret } from './secret'
import { buildSeedRequests } from './seed/requests'
import { decodeChanges, encodeChanges, MAX_CHUNKS } from './visitor-changes'

const THIRTY_DAYS = 60 * 60 * 24 * 30
const COOKIE_NAMES = Array.from(
  { length: MAX_CHUNKS },
  (_, index) => `approveflow_data_${index}`,
)

/**
 * Loads the store of the visitor who sent this request. The changes live in the
 * visitor's own cookies: nothing is kept on the server, so nothing can leak to others.
 */
export async function loadVisitorStore(today: string): Promise<RequestStore> {
  const cookieStore = await cookies()
  const chunks = COOKIE_NAMES.flatMap((name) => cookieStore.get(name)?.value ?? [])
  const changes = chunks.length > 0 ? decodeChanges(chunks, getSecret()) : null
  const baseDate = changes?.baseDate ?? today

  return createRequestStore({
    seed: buildSeedRequests(baseDate),
    baseDate,
    changes,
    persist(next) {
      const newChunks = next ? encodeChanges(next, getSecret()) : []
      COOKIE_NAMES.forEach((name, index) => {
        const value = newChunks[index]
        if (value === undefined) {
          cookieStore.delete(name)
          return
        }
        cookieStore.set(name, value, {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          maxAge: THIRTY_DAYS,
          path: '/',
        })
      })
    },
  })
}
