'use client'

import { useMutation } from '@apollo/client/react'
import { useRef, useState } from 'react'
import { NoteField } from './note-field'
import { AddCommentMutation } from './queries'
import { Button } from '@/components/ui/button'
import { getErrorText } from '@/graphql/errors'
import { useI18n } from '@/i18n/provider'

export function CommentForm({ requestId }: { requestId: string }) {
  const { messages } = useI18n()
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const [addComment, { loading }] = useMutation(AddCommentMutation)

  async function send() {
    if (body.trim() === '') {
      setError(messages.apiErrors.COMMENT_REQUIRED)
      fieldRef.current?.focus()
      return
    }
    try {
      await addComment({ variables: { id: requestId, body: body.trim() } })
      setBody('')
    } catch (failure) {
      setError(getErrorText(failure, messages))
    }
    fieldRef.current?.focus()
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
      className="mt-5 border-t border-line pt-5"
    >
      <NoteField
        id="comment"
        label={messages.requestDetails.comment}
        value={body}
        error={error}
        fieldRef={fieldRef}
        onChange={(value) => {
          setError(null)
          setBody(value)
        }}
      />
      <Button type="submit" variant="secondary" disabled={loading} className="mt-3">
        {messages.requestDetails.sendComment}
      </Button>
    </form>
  )
}
