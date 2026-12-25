'use client'

import { useQuery } from '@apollo/client/react'
import { emptyValues } from './form-values'
import { FormOptionsQuery } from './queries'
import { RequestForm } from './request-form'
import { QueryError } from '@/components/ui/query-error'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@/i18n/provider'

export function NewRequest() {
  const { requestForm } = useI18n().messages
  const { data, error, refetch } = useQuery(FormOptionsQuery)

  if (data) {
    return (
      <RequestForm
        requestId={null}
        isDraft
        initialValues={emptyValues(data.me.department.id)}
        departments={data.departments}
      />
    )
  }
  return (
    <div className="mt-6 max-w-3xl">
      {error ? (
        <QueryError error={error} onRetry={() => void refetch()} />
      ) : (
        <Skeleton label={requestForm.loading} rows={6} />
      )}
    </div>
  )
}
