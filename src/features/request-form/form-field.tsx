'use client'

import { useField } from 'formik'
import type { ReactNode } from 'react'
import { FIELD_STYLES, LABEL_STYLES } from '@/components/ui/field-styles'
import type { Messages } from '@/i18n/messages/en'
import { useI18n } from '@/i18n/provider'

type FieldErrorText = keyof Messages['fieldErrors']

type ControlProps = {
  id: string
  name: string
  value: string
  onChange: (event: { target: unknown }) => void
  onBlur: (event: unknown) => void
  className: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

/** A label, a control, a hint and an error, linked for screen readers. */
export function FormField({
  name,
  label,
  hint,
  invalidText = 'INVALID',
  children,
}: {
  name: string
  label: string
  hint?: string
  /** The text for a value that cannot be read, when a precise one helps. */
  invalidText?: FieldErrorText
  children: (control: ControlProps) => ReactNode
}) {
  const [field, { touched, error }] = useField<string>(name)
  const hasError = touched && error !== undefined
  const describedBy = [hint && `${name}-hint`, hasError && `${name}-error`]
    .filter(Boolean)
    .join(' ')

  return (
    <div>
      <label htmlFor={name} className={LABEL_STYLES}>
        {label}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {children({
        ...field,
        id: name,
        className: FIELD_STYLES,
        'aria-invalid': hasError,
        'aria-describedby': describedBy || undefined,
      })}
      {hasError && (
        <FieldError
          id={`${name}-error`}
          code={error === 'INVALID' ? invalidText : error}
        />
      )}
    </div>
  )
}

export function FieldError({ id, code }: { id: string; code: string }) {
  const texts: Record<string, string> = useI18n().messages.fieldErrors
  return (
    <p id={id} className="mt-1 text-sm text-danger">
      {texts[code] ?? texts.INVALID}
    </p>
  )
}
