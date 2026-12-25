import type { User } from '@/domain/types'
import type { Locale } from '@/i18n/locales'
import type { RequestStore } from '@/server/request-store'

export type GraphQLContext = {
  currentUser: User | null
  locale: Locale
  store: RequestStore
  /** ISO time at which this call started. */
  now: string
}
