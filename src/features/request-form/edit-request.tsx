'use client'

import { useQuery } from '@apollo/client/react'
import Link from 'next/link'
import { valuesFromRequest } from './form-values'
import { FormOptionsQuery } from './queries'
import { RequestForm } from './request-form'
import { buttonStyles } from '@/components/ui/button'
import { QueryError } from '@/components/ui/query-error'
import { Skeleton } from '@/components/ui/skeleton'
import { RequestDetailsQuery } from '@/features/requests/queries'
import { useI18n } from '@/i18n/provider'

export function EditRequest({ id }: { id: string }) {
  const { requestForm: text, requestDetails } = useI18n().messages
  const options = useQuery(FormOptionsQuery)
  // Outside the cache, so the form does not disappear while the request is submitted.
  const details = useQuery(RequestDetailsQuery, {
    variables: { id },
    fetchPolicy: 'no-cache',
  })
  const error = options.error ?? details.error

  if (error) {
    const retry = () => {
      if (options.error) void options.refetch()
      if (details.error) void details.refetch()
    }
    return (
      <div className="mt-6 max-w-3xl">
        <QueryError error={error} onRetry={retry} />
      </div>
    )
  }
  if (!options.data || !details.data) {
    return (
      <div className="mt-6 max-w-3xl">
        <Skeleton label={text.loading} rows={6} />
      </div>
    )
  }

  const { request } = details.data
  if (!request?.allowedActions.includes('edit')) {
    return (
      <div className="mt-6 max-w-3xl rounded-lg border border-line bg-surface p-6">
        <h2 className="font-semibold">{text.notEditable}</h2>
        <p className="mt-1 text-sm text-ink-muted">{text.notEditableBody}</p>
        <Link href="/requests" className={`mt-4 ${buttonStyles('primary')}`}>
          {requestDetails.back}
        </Link>
      </div>
    )
  }

  return (
    <RequestForm
      requestId={request.id}
      isDraft={request.status === 'draft'}
      initialValues={valuesFromRequest(request)}
      departments={options.data.departments}
    />
  )
}
