'use client'

import { useQuery } from '@apollo/client/react'
import { useFormikContext } from 'formik'
import { UserCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { readItems, type FormValues } from './form-values'
import { ApprovalPreviewQuery } from './queries'
import { QueryError } from '@/components/ui/query-error'
import { lineTotalCents, requestTotalCents } from '@/domain/totals'
import { ItemList } from '@/features/requests/item-list'
import type { FormOptionsQuery } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

export function ReviewStep({
  departments,
}: {
  departments: FormOptionsQuery['departments']
}) {
  const { messages, format } = useI18n()
  const fields = messages.requestFields
  const { values } = useFormikContext<FormValues>()
  const items = readItems(values)
  const totalCents = requestTotalCents(items)

  return (
    <div className="space-y-8">
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <Entry label={fields.title}>{values.title}</Entry>
        <Entry label={fields.department}>
          {departments.find(({ id }) => id === values.departmentId)?.name}
        </Entry>
        <Entry label={fields.neededBy}>
          {values.neededBy && format.calendarDate(values.neededBy)}
        </Entry>
        <Entry label={fields.supplier}>{values.supplier}</Entry>
        <Entry label={fields.reason}>{values.reason}</Entry>
        <Entry label={fields.attachment}>
          {values.attachmentName ?? messages.requestDetails.notSet}
        </Entry>
      </dl>

      <section>
        <h3 className="font-semibold">{messages.requestDetails.items}</h3>
        <ItemList
          items={items.map((item) => ({ ...item, totalCents: lineTotalCents(item) }))}
          totalCents={totalCents}
        />
      </section>

      <Approvers totalCents={totalCents} />
    </div>
  )
}

/** Asks the server, so the preview always follows the same rules as the approval. */
function Approvers({ totalCents }: { totalCents: number }) {
  const { requestForm: text, requestDetails } = useI18n().messages
  const { data, error, refetch } = useQuery(ApprovalPreviewQuery, {
    variables: { totalCents },
  })

  return (
    <section>
      <h3 className="font-semibold">{text.approvers}</h3>
      {error && !data && <QueryError error={error} onRetry={() => void refetch()} />}
      {!error && !data && (
        <p role="status" className="mt-3 text-sm text-ink-muted">
          {text.approversLoading}
        </p>
      )}
      <ol className="mt-3 space-y-3">
        {data?.approvalPreview.map(({ stage, reason, approver }) => (
          <li key={stage} className="flex gap-3 text-sm">
            <UserCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            <div>
              <p className="font-medium">{approver.name}</p>
              <p className="text-ink-muted">{requestDetails.approverReasons[reason]}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Entry({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-ink-muted">{label}</dt>
      <dd dir="auto" className="mt-0.5 break-words whitespace-pre-line">
        {children}
      </dd>
    </div>
  )
}
