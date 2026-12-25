'use client'

import { useMutation } from '@apollo/client/react'
import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { graphql } from '@/graphql/generated'
import { getErrorText } from '@/graphql/errors'
import { useI18n } from '@/i18n/provider'

const ResetDemoDataMutation = graphql(`
  mutation ResetDemoData {
    resetDemoData
  }
`)

/** Asks once more before it removes the visitor's changes. */
export function ResetDemoData({ className }: { className: string }) {
  const { messages } = useI18n()
  const text = messages.roleMenu
  const [isConfirming, setIsConfirming] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [reset, { loading, client }] = useMutation(ResetDemoDataMutation)

  async function press() {
    setResult(null)
    if (!isConfirming) {
      setIsConfirming(true)
      return
    }
    setIsConfirming(false)
    try {
      await reset()
      setResult(text.resetDone)
      // Empties the cache and loads the data of the open page again.
      await client.resetStore()
    } catch (error) {
      setResult(getErrorText(error, messages))
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={loading}
        onClick={() => void press()}
        onBlur={() => setIsConfirming(false)}
        className={`${className} ${isConfirming ? 'font-medium text-danger' : ''}`}
      >
        {isConfirming ? text.confirmReset : text.reset}
        <RotateCcw aria-hidden className="size-4" />
      </button>
      <p role="status" className="px-3 text-sm text-ink-muted">
        {result}
      </p>
    </>
  )
}
