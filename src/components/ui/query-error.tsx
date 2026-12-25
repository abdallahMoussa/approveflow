'use client'

import { Button } from './button'
import { getErrorText } from '@/graphql/errors'
import { useI18n } from '@/i18n/provider'

export function QueryError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { messages } = useI18n()

  return (
    <div role="alert" className="rounded-lg border border-line bg-surface p-6">
      <h2 className="font-semibold">{messages.error.heading}</h2>
      <p className="mt-1 text-sm text-ink-muted">{getErrorText(error, messages)}</p>
      <Button className="mt-4" onClick={onRetry}>
        {messages.error.retry}
      </Button>
    </div>
  )
}
