'use client'

import type { RefObject } from 'react'
import { FIELD_STYLES, LABEL_STYLES } from '@/components/ui/field-styles'
import { MAX_NOTE_LENGTH } from '@/domain/request-actions'

/** The text area for a reason or a comment, with its error linked to it. */
export function NoteField({
  id,
  label,
  value,
  error,
  fieldRef,
  onChange,
}: {
  id: string
  label: string
  value: string
  error: string | null
  fieldRef: RefObject<HTMLTextAreaElement | null>
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_STYLES}>
        {label}
      </label>
      <textarea
        ref={fieldRef}
        id={id}
        rows={3}
        required
        maxLength={MAX_NOTE_LENGTH}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== null}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${FIELD_STYLES} py-2`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
