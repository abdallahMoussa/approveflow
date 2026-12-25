import type { RequestDetailsFragment } from '@/graphql/generated/graphql'

/** Apollo Client needs type names to store objects, but the generated types omit them. */
function typed<T extends object>(typeName: string, value: T): T {
  return { __typename: typeName, ...value }
}

/** A request above the limit that waits for its manager, as the manager sees it. */
export const PENDING_REQUEST: RequestDetailsFragment = typed('PurchaseRequest', {
  id: 'PR-1',
  title: 'Workstations',
  reason: 'Rendering is slow',
  status: 'pending_manager',
  neededBy: '2026-07-01',
  totalCents: 7_180_00,
  supplier: 'Bramble Computing',
  attachmentName: null,
  createdAt: '2026-06-01T09:00:00.000Z',
  requester: typed('User', {
    id: 'maya',
    name: 'Maya Lindqvist',
    jobTitle: 'Product designer',
  }),
  department: typed('Department', { id: 'design', name: 'Design' }),
  currentApprover: typed('User', { id: 'tomas', name: 'Tomas Arden' }),
  items: [
    typed('LineItem', {
      name: 'Workstation',
      quantity: 2,
      unitPriceCents: 3_590_00,
      totalCents: 7_180_00,
    }),
  ],
  approvalProgress: [
    typed('ApprovalProgressStep', {
      stage: 'manager',
      reason: 'manager',
      state: 'current',
      approver: typed('User', { id: 'tomas', name: 'Tomas Arden' }),
    }),
    typed('ApprovalProgressStep', {
      stage: 'admin',
      reason: 'above_limit',
      state: 'not_reached',
      approver: typed('User', { id: 'ines', name: 'Ines Calder' }),
    }),
  ],
  activity: [
    typed('ActivityEvent', {
      id: 'PR-1-1',
      type: 'submitted',
      at: '2026-06-01T09:30:00.000Z',
      note: null,
      actor: typed('User', { id: 'maya', name: 'Maya Lindqvist' }),
    }),
  ],
  allowedActions: ['approve', 'reject', 'request_changes', 'comment'],
})
