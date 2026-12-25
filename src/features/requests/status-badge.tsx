'use client'

import {
  Ban,
  CircleCheck,
  CircleX,
  Clock,
  MessageSquareText,
  PencilLine,
} from 'lucide-react'
import type { RequestStatus } from '@/domain/types'
import { useI18n } from '@/i18n/provider'

const WAITING = { Icon: Clock, styles: 'bg-warning-soft text-warning' }

const APPEARANCE = {
  draft: { Icon: PencilLine, styles: 'bg-canvas text-ink-muted' },
  pending_manager: WAITING,
  pending_admin: WAITING,
  changes_requested: { Icon: MessageSquareText, styles: 'bg-accent-soft text-accent' },
  approved: { Icon: CircleCheck, styles: 'bg-success-soft text-success' },
  rejected: { Icon: CircleX, styles: 'bg-danger-soft text-danger' },
  cancelled: { Icon: Ban, styles: 'bg-canvas text-ink-muted' },
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { messages } = useI18n()
  const { Icon, styles } = APPEARANCE[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium whitespace-nowrap ${styles}`}
    >
      <Icon aria-hidden className="size-3.5" />
      {messages.statuses[status]}
    </span>
  )
}
