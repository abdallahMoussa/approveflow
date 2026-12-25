import type { Role } from './roles'
import type { LocalizedText } from '@/i18n/locales'

/** Demo data is written in both languages. Text typed by a visitor stays as typed. */
export type ContentText = string | LocalizedText

export type Department = { id: string; name: LocalizedText }

export type User = {
  id: string
  name: LocalizedText
  jobTitle: LocalizedText
  role: Role
  departmentId: string
  managerId: string | null
  /** Receives this person's approvals while they are away. */
  backupApproverId: string | null
  isAway: boolean
}

export const REQUEST_STATUSES = [
  'draft',
  'pending_manager',
  'pending_admin',
  'changes_requested',
  'approved',
  'rejected',
  'cancelled',
] as const

export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export type LineItem = {
  name: ContentText
  quantity: number
  /** Money is kept in whole cents, because decimals such as 0.1 + 0.2 are not exact. */
  unitPriceCents: number
}

export type ActivityType =
  | 'created'
  | 'edited'
  | 'submitted'
  | 'approved'
  | 'rejected'
  | 'changes_requested'
  | 'cancelled'
  | 'commented'

export type ActivityEvent = {
  id: string
  type: ActivityType
  actorId: string
  at: string
  /** The reason or the comment. */
  note: ContentText | null
}

/** The part of a request that its owner writes. */
export type RequestContent = {
  title: ContentText
  departmentId: string
  /** Calendar date, YYYY-MM-DD. */
  neededBy: string | null
  reason: ContentText
  items: LineItem[]
  supplier: ContentText
  attachmentName: string | null
}

export type PurchaseRequest = RequestContent & {
  id: string
  requesterId: string
  status: RequestStatus
  currentApproverId: string | null
  createdAt: string
  submittedAt: string | null
  /** Oldest first. Comments are activity too, so nothing is recorded twice. */
  activity: ActivityEvent[]
}
