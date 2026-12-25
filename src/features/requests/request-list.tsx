'use client'

import { useQuery } from '@apollo/client/react'
import { hasFilters, toQueryVariables } from './list-params'
import { RequestListQuery } from './queries'
import { RequestCards } from './request-cards'
import { RequestFilters } from './request-filters'
import { RequestTable } from './request-table'
import { updateListParams, useListParams } from './use-list-params'
import { Button } from '@/components/ui/button'
import { QueryError } from '@/components/ui/query-error'
import { Skeleton } from '@/components/ui/skeleton'
import { fillMessage } from '@/i18n/format'
import { useI18n } from '@/i18n/provider'

export function RequestList() {
  const { messages, format } = useI18n()
  const text = messages.requestList
  const params = useListParams()
  const { data, previousData, error, loading, refetch } = useQuery(RequestListQuery, {
    variables: toQueryVariables(params),
    fetchPolicy: 'cache-and-network',
  })
  // The old rows stay, dimmed, while the next ones load. The page does not jump.
  const result = (data ?? (loading ? previousData : undefined))?.requests

  return (
    <div className="mt-6 space-y-4">
      <RequestFilters params={params} onChange={updateListParams} />

      {!result && !error && <Skeleton label={text.loading} rows={8} />}
      {!result && error && <QueryError error={error} onRetry={() => void refetch()} />}

      {result && (
        <div aria-busy={loading} className={data ? 'space-y-4' : 'space-y-4 opacity-60'}>
          <p role="status" className="text-sm text-ink-muted">
            {fillMessage(text.results, { count: format.number(result.totalCount) })}
          </p>

          {result.totalCount === 0 ? (
            <div className="rounded-lg border border-line bg-surface p-6">
              <h2 className="font-semibold">
                {hasFilters(params) ? text.noMatchHeading : text.emptyHeading}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                {hasFilters(params) ? text.noMatchBody : text.emptyBody}
              </p>
            </div>
          ) : (
            <>
              <RequestTable
                requests={result.items}
                sort={params.sort}
                onSort={(sort) => updateListParams({ sort })}
              />
              <RequestCards requests={result.items} />
            </>
          )}

          {result.pageCount > 1 && (
            <nav
              aria-label={text.pagination}
              className="flex items-center justify-between gap-4"
            >
              <Button
                variant="secondary"
                disabled={result.page === 1}
                onClick={() => updateListParams({ page: result.page - 1 })}
              >
                {text.previous}
              </Button>
              <p className="text-sm text-ink-muted">
                {fillMessage(text.page, {
                  page: format.number(result.page),
                  pageCount: format.number(result.pageCount),
                })}
              </p>
              <Button
                variant="secondary"
                disabled={result.page === result.pageCount}
                onClick={() => updateListParams({ page: result.page + 1 })}
              >
                {text.next}
              </Button>
            </nav>
          )}
        </div>
      )}
    </div>
  )
}
