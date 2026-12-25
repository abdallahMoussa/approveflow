'use client'

import { useQuery } from '@apollo/client/react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ActivityTimeline } from './activity-timeline'
import { ApprovalProgress } from './approval-progress'
import { CommentForm } from './comment-form'
import { ItemList } from './item-list'
import { RequestDetailsQuery } from './queries'
import { RequestActions } from './request-actions'
import { StatusBadge } from './status-badge'
import { buttonStyles } from '@/components/ui/button'
import { QueryError } from '@/components/ui/query-error'
import { Skeleton } from '@/components/ui/skeleton'
import type { RequestDetailsFragment } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

export function RequestDetails({ id }: { id: string }) {
  const { requestDetails } = useI18n().messages
  const { data, error, refetch } = useQuery(RequestDetailsQuery, {
    variables: { id },
    fetchPolicy: 'cache-and-network',
  })

  if (data?.request) return <LoadedRequest request={data.request} />
  if (error) return <QueryError error={error} onRetry={() => void refetch()} />
  if (!data) return <Skeleton label={requestDetails.loading} rows={10} />

  return (
    <>
      <h1 className="text-2xl font-semibold">{requestDetails.unavailableHeading}</h1>
      <p className="mt-2 max-w-prose text-ink-muted">{requestDetails.unavailableBody}</p>
      <Link href="/requests" className={`mt-6 ${buttonStyles('primary')}`}>
        {requestDetails.back}
      </Link>
    </>
  )
}

function LoadedRequest({ request }: { request: RequestDetailsFragment }) {
  const { messages, format } = useI18n()
  const text = messages.requestDetails
  const fields = messages.requestFields

  return (
    <>
      <Link href="/requests" className="text-sm font-medium text-accent hover:underline">
        {text.back}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-2xl font-semibold break-words">{request.title}</h1>
        <StatusBadge status={request.status} />
      </div>
      <p className="mt-1 text-ink-muted">
        {request.id} · {request.requester.name} · {request.requester.jobTitle}
      </p>

      {/* On small screens the actions come before the long details. */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:order-last">
          <RequestActions request={request} />
          <ApprovalProgress steps={request.approvalProgress} />
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Panel heading={text.items}>
            <ItemList items={request.items} totalCents={request.totalCents} />
          </Panel>

          <Panel heading={text.details}>
            <dl className="mt-3 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <Detail label={fields.department}>{request.department.name}</Detail>
              <Detail label={fields.neededBy}>
                {request.neededBy ? format.calendarDate(request.neededBy) : text.notSet}
              </Detail>
              <Detail label={fields.supplier}>{request.supplier || text.notSet}</Detail>
              <Detail label={fields.attachment}>
                {request.attachmentName ? (
                  <>
                    <bdi>{request.attachmentName}</bdi>
                    <span className="block text-ink-muted">{text.attachmentNote}</span>
                  </>
                ) : (
                  text.notSet
                )}
              </Detail>
              <Detail label={fields.reason} isWide>
                <span dir="auto" className="block whitespace-pre-line">
                  {request.reason || text.notSet}
                </span>
              </Detail>
            </dl>
          </Panel>

          <Panel heading={text.activity}>
            <ActivityTimeline activity={request.activity} />
            {request.allowedActions.includes('comment') && (
              <CommentForm requestId={request.id} />
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}

function Panel({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="font-semibold">{heading}</h2>
      {children}
    </section>
  )
}

function Detail({
  label,
  isWide = false,
  children,
}: {
  label: string
  isWide?: boolean
  children: ReactNode
}) {
  return (
    <div className={isWide ? 'sm:col-span-2' : undefined}>
      <dt className="text-ink-muted">{label}</dt>
      <dd className="mt-0.5 break-words">{children}</dd>
    </div>
  )
}
