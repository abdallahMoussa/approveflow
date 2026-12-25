import { CombinedGraphQLErrors } from '@apollo/client/errors'
import type { Messages } from '@/i18n/messages/en'

/** The stable code of an API error, or NETWORK when no answer arrived. */
export function getErrorCode(error: unknown): string {
  if (!CombinedGraphQLErrors.is(error)) return 'NETWORK'
  const code = error.errors[0]?.extensions?.code
  return typeof code === 'string' ? code : 'UNKNOWN'
}

export function getErrorText(error: unknown, messages: Messages): string {
  const texts: Record<string, string> = messages.apiErrors
  return texts[getErrorCode(error)] ?? messages.apiErrors.UNKNOWN
}
