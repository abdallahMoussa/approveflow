import { GraphQLError } from 'graphql'
import { DomainError } from '@/domain/errors'
import type { FieldError } from '@/domain/request-schema'
import { StorageFullError } from '@/server/visitor-changes'

/**
 * GraphQL Yoga hides unexpected errors from the client. Only errors created here
 * reach it, each with a stable code that the interface can translate.
 */
export function apiError(code: string, fields?: FieldError[]): GraphQLError {
  return new GraphQLError(code, { extensions: { code, ...(fields && { fields }) } })
}

/** Runs a change and turns an expected refusal into an API error. */
export function withApiErrors<T>(change: () => T): T {
  try {
    return change()
  } catch (error) {
    if (error instanceof DomainError) throw apiError(error.code)
    if (error instanceof StorageFullError) throw apiError('DEMO_STORAGE_FULL')
    throw error
  }
}
