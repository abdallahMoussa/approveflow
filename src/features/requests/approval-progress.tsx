'use client'

import { Circle, CircleCheck, CircleX, Clock, MessageSquareText } from 'lucide-react'
import type { RequestDetailsFragment } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

const APPEARANCE = {
  approved: { Icon: CircleCheck, color: 'text-success' },
  current: { Icon: Clock, color: 'text-warning' },
  rejected: { Icon: CircleX, color: 'text-danger' },
  changes_requested: { Icon: MessageSquareText, color: 'text-accent' },
  not_reached: { Icon: Circle, color: 'text-ink-muted' },
}

export function ApprovalProgress({
  steps,
}: {
  steps: RequestDetailsFragment['approvalProgress']
}) {
  const { requestDetails } = useI18n().messages

  return (
    <section
      aria-labelledby="progress-heading"
      className="rounded-lg border border-line bg-surface p-5"
    >
      <h2 id="progress-heading" className="font-semibold">
        {requestDetails.progress}
      </h2>
      <ol className="mt-4 space-y-4">
        {steps.map((step) => {
          const { Icon, color } = APPEARANCE[step.state]
          return (
            <li key={step.stage} className="flex gap-3 text-sm">
              <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${color}`} />
              <div>
                <p className="font-medium">{step.approver.name}</p>
                <p className="text-ink-muted">
                  {requestDetails.approverReasons[step.reason]}
                </p>
                <p className={color}>{requestDetails.progressStates[step.state]}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
