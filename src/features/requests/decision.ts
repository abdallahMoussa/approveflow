import type { RequestDetailsFragment } from '@/graphql/generated/graphql'

export type Decision = 'approve' | 'reject' | 'request_changes'

/**
 * What the request will look like if the server accepts the decision. The screen shows
 * this at once. Apollo Client then replaces it with the real answer, or removes it when
 * the server refuses.
 */
export function predictDecision(
  request: RequestDetailsFragment,
  decision: Decision,
  reason: string | null,
  now: string,
): RequestDetailsFragment {
  const currentIndex = request.approvalProgress.findIndex(
    ({ state }) => state === 'current',
  )
  const nextStep =
    decision === 'approve' ? request.approvalProgress[currentIndex + 1] : undefined
  const outcome = {
    approve: 'approved',
    reject: 'rejected',
    request_changes: 'changes_requested',
  } as const
  const type = outcome[decision]
  const event = request.currentApprover && {
    // Apollo Client needs the type name to store the event.
    __typename: 'ActivityEvent',
    id: `${request.id}-predicted`,
    type,
    at: now,
    note: reason,
    actor: request.currentApprover,
  }

  return {
    ...request,
    status: nextStep ? 'pending_admin' : type,
    currentApprover: nextStep?.approver ?? null,
    approvalProgress: request.approvalProgress.map((step, index) => {
      if (index === currentIndex) return { ...step, state: type }
      return step === nextStep ? { ...step, state: 'current' } : step
    }),
    activity: event ? [...request.activity, event] : request.activity,
    allowedActions: ['comment'],
  }
}
