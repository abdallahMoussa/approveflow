'use client'

import { useFormikContext } from 'formik'
import { Paperclip } from 'lucide-react'
import { useRef, useState } from 'react'
import { FieldError, FormField } from './form-field'
import type { FormValues } from './form-values'
import { Button } from '@/components/ui/button'
import { FIELD_STYLES, LABEL_STYLES } from '@/components/ui/field-styles'
import { LIMITS } from '@/domain/request-schema'
import { useI18n } from '@/i18n/provider'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const FILE_TYPES = ['application/pdf', 'image/png', 'image/jpeg']

function checkFile(file: File): 'FILE_TYPE' | 'FILE_SIZE' | 'TOO_LONG' | null {
  const hasExtension = /\.(pdf|png|jpe?g)$/i.test(file.name)
  if (!hasExtension || !FILE_TYPES.includes(file.type)) return 'FILE_TYPE'
  if (file.size > MAX_FILE_SIZE) return 'FILE_SIZE'
  return file.name.length > LIMITS.attachmentName ? 'TOO_LONG' : null
}

export function SupplierStep() {
  const { requestForm: text, requestFields: fields } = useI18n().messages
  const { values, setFieldValue } = useFormikContext<FormValues>()
  const [fileError, setFileError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function choose(file: File | undefined) {
    if (!file) return
    const error = checkFile(file)
    setFileError(error)
    // Only the name is kept. A refused file does not replace an accepted one.
    if (!error) void setFieldValue('attachmentName', file.name)
  }

  return (
    <div className="space-y-5">
      <FormField name="supplier" label={fields.supplier}>
        {(control) => <input {...control} type="text" maxLength={LIMITS.supplier} />}
      </FormField>

      <div>
        <label htmlFor="attachment" className={LABEL_STYLES}>
          {text.attachmentLabel}
        </label>
        <p id="attachment-hint" className="text-sm text-ink-muted">
          {text.attachmentHint}
        </p>
        <input
          ref={inputRef}
          id="attachment"
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          aria-invalid={fileError !== null}
          aria-describedby={`attachment-hint${fileError ? ' attachment-error' : ''}`}
          onChange={(event) => choose(event.target.files?.[0])}
          className={`${FIELD_STYLES} py-2`}
        />
        {fileError && <FieldError id="attachment-error" code={fileError} />}
        {values.attachmentName && (
          <p className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <Paperclip aria-hidden className="size-4 text-ink-muted" />
            <bdi className="min-w-0 break-all">{values.attachmentName}</bdi>
            <Button
              variant="secondary"
              onClick={() => {
                void setFieldValue('attachmentName', null)
                if (inputRef.current) inputRef.current.value = ''
                inputRef.current?.focus()
              }}
            >
              {text.removeAttachment}
            </Button>
          </p>
        )}
      </div>
    </div>
  )
}
