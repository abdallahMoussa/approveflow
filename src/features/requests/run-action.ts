import type { ApolloClient } from '@apollo/client'
import { predictDecision } from './decision'
import {
  ApproveRequestMutation,
  CancelRequestMutation,
  RejectRequestMutation,
  RequestChangesMutation,
  SubmitRequestMutation,
} from './queries'
import type { RequestDetailsFragment } from '@/graphql/generated/graphql'

export type StatusAction =
  | { type: 'submit' | 'approve' | 'cancel' }
  | { type: 'reject' | 'request_changes'; reason: string }

/** Sends one action. The promise rejects when the server refuses it. */
export async function runAction(
  client: ApolloClient,
  request: RequestDetailsFragment,
  action: StatusAction,
): Promise<void> {
  const { id } = request
  const now = new Date().toISOString()

  switch (action.type) {
    case 'submit':
      await client.mutate({ mutation: SubmitRequestMutation, variables: { id } })
      return
    case 'cancel':
      await client.mutate({ mutation: CancelRequestMutation, variables: { id } })
      return
    case 'approve':
      await client.mutate({
        mutation: ApproveRequestMutation,
        variables: { id },
        optimisticResponse: {
          approveRequest: predictDecision(request, 'approve', null, now),
        },
      })
      return
    case 'reject':
      await client.mutate({
        mutation: RejectRequestMutation,
        variables: { id, reason: action.reason },
        optimisticResponse: {
          rejectRequest: predictDecision(request, 'reject', action.reason, now),
        },
      })
      return
    case 'request_changes':
      await client.mutate({
        mutation: RequestChangesMutation,
        variables: { id, reason: action.reason },
        optimisticResponse: {
          requestChanges: predictDecision(request, 'request_changes', action.reason, now),
        },
      })
  }
}
