import { getApprovalRoute, type ApprovalStep } from './approval'
import { requestTotalCents } from './totals'
import { isPending } from './transitions'
import type { PurchaseRequest, User } from './types'

export type StepState =
  'approved' | 'current' | 'rejected' | 'changes_requested' | 'not_reached'

export type ApprovalProgressStep = ApprovalStep & { state: StepState }

/** The approval route of a request, with how far it has come. */
export function getApprovalProgress(
  request: PurchaseRequest,
  requester: User,
  users: readonly User[],
): ApprovalProgressStep[] {
  // Approvals from before the last submit do not count, because the route starts again.
  const lastSubmit = request.activity.findLastIndex(({ type }) => type === 'submitted')
  const approvals = request.activity
    .slice(lastSubmit + 1)
    .filter(({ type }) => type === 'approved').length

  return getApprovalRoute(requester, requestTotalCents(request.items), users).map(
    (step, index) => ({ ...step, state: stateOf(index) }),
  )

  function stateOf(index: number): StepState {
    if (index < approvals) return 'approved'
    if (index > approvals) return 'not_reached'
    if (isPending(request.status)) return 'current'
    if (request.status === 'rejected' || request.status === 'changes_requested') {
      return request.status
    }
    return 'not_reached'
  }
}
