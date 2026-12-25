'use client'

import { useApolloClient } from '@apollo/client/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { NoteField } from './note-field'
import { runAction, type StatusAction } from './run-action'
import { Button, buttonStyles } from '@/components/ui/button'
import type { RequestDetailsFragment } from '@/graphql/generated/graphql'
import { getErrorText } from '@/graphql/errors'
import { useI18n } from '@/i18n/provider'

type OpenForm = 'reject' | 'request_changes' | 'cancel'

/** The server decides which actions exist. This only shows them. */
const BUTTONS = ['submit', 'approve', 'request_changes', 'reject', 'cancel'] as const

export function RequestActions({ request }: { request: RequestDetailsFragment }) {
  const { messages } = useI18n()
  const text = messages.requestActions
  const client = useApolloClient()
  const [openForm, setOpenForm] = useState<OpenForm | null>(null)
  const [reason, setReason] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [notice, setNotice] = useState<{ isError: boolean; text: string } | null>(null)
  const noticeRef = useRef<HTMLParagraphElement>(null)

  // The pressed button is gone after an action, so the focus moves to the result.
  useEffect(() => {
    if (notice) noticeRef.current?.focus()
  }, [notice])

  async function perform(action: StatusAction) {
    setNotice(null)
    setIsBusy(true)
    try {
      await runAction(client, request, action)
      setOpenForm(null)
      setReason('')
      setNotice({ isError: false, text: text.done[action.type] })
    } catch (error) {
      // The form stays open with the typed reason, ready for another try.
      setNotice({ isError: true, text: getErrorText(error, messages) })
    } finally {
      setIsBusy(false)
    }
  }

  function press(action: (typeof BUTTONS)[number]) {
    setNotice(null)
    if (action === 'submit' || action === 'approve') void perform({ type: action })
    else setOpenForm(action)
  }

  const available = BUTTONS.filter((action) => request.allowedActions.includes(action))
  const activeForm = openForm && available.includes(openForm) ? openForm : null

  return (
    <section
      aria-labelledby="actions-heading"
      className="rounded-lg border border-line bg-surface p-5"
    >
      <h2 id="actions-heading" className="font-semibold">
        {text.heading}
      </h2>

      {notice && (
        <p
          ref={noticeRef}
          tabIndex={-1}
          role={notice.isError ? 'alert' : 'status'}
          className={`mt-3 rounded-md p-3 text-sm ${notice.isError ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'}`}
        >
          {notice.text}
        </p>
      )}

      {available.length === 0 && !notice && (
        <p className="mt-2 text-sm text-ink-muted">{text.none}</p>
      )}

      {activeForm === null && available.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          {request.allowedActions.includes('edit') && (
            <Link
              href={`/requests/${request.id}/edit`}
              className={buttonStyles('secondary')}
            >
              {text.edit}
            </Link>
          )}
          {available.map((action) => (
            <Button
              key={action}
              variant={
                action === 'approve' || action === 'submit' ? 'primary' : 'secondary'
              }
              disabled={isBusy}
              onClick={() => press(action)}
            >
              {text[action]}
            </Button>
          ))}
        </div>
      )}

      {(activeForm === 'reject' || activeForm === 'request_changes') && (
        <ReasonForm
          key={activeForm}
          type={activeForm}
          reason={reason}
          isBusy={isBusy}
          onChange={setReason}
          onBack={() => setOpenForm(null)}
          onConfirm={() => void perform({ type: activeForm, reason: reason.trim() })}
        />
      )}

      {activeForm === 'cancel' && (
        <div className="mt-3">
          <p className="text-sm">{text.confirmCancel}</p>
          <FormButtons
            confirmLabel={text.cancel}
            isBusy={isBusy}
            onBack={() => setOpenForm(null)}
            onConfirm={() => void perform({ type: 'cancel' })}
          />
        </div>
      )}
    </section>
  )
}

function ReasonForm({
  type,
  reason,
  isBusy,
  onChange,
  onBack,
  onConfirm,
}: {
  type: 'reject' | 'request_changes'
  reason: string
  isBusy: boolean
  onChange: (reason: string) => void
  onBack: () => void
  onConfirm: () => void
}) {
  const { messages } = useI18n()
  const [isMissing, setIsMissing] = useState(false)
  const fieldRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => fieldRef.current?.focus(), [])

  function confirm() {
    if (reason.trim() === '') {
      setIsMissing(true)
      fieldRef.current?.focus()
      return
    }
    onConfirm()
  }

  return (
    <div className="mt-3">
      <NoteField
        id="reason"
        label={messages.requestActions.reasonLabel[type]}
        value={reason}
        error={isMissing ? messages.apiErrors.REASON_REQUIRED : null}
        fieldRef={fieldRef}
        onChange={(value) => {
          setIsMissing(false)
          onChange(value)
        }}
      />
      <FormButtons
        confirmLabel={messages.requestActions[type]}
        isBusy={isBusy}
        onBack={onBack}
        onConfirm={confirm}
      />
    </div>
  )
}

function FormButtons({
  confirmLabel,
  isBusy,
  onBack,
  onConfirm,
}: {
  confirmLabel: string
  isBusy: boolean
  onBack: () => void
  onConfirm: () => void
}) {
  const { messages } = useI18n()

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <Button disabled={isBusy} onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button variant="secondary" disabled={isBusy} onClick={onBack}>
        {messages.requestActions.keep}
      </Button>
    </div>
  )
}
