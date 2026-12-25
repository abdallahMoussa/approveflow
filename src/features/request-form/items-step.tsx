'use client'

import { FieldArray, useFormikContext } from 'formik'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { FieldError, FormField } from './form-field'
import { EMPTY_ITEM, readItems, type FormValues } from './form-values'
import { Button } from '@/components/ui/button'
import { LIMITS } from '@/domain/request-schema'
import { requestTotalCents } from '@/domain/totals'
import { fillMessage } from '@/i18n/format'
import { useI18n } from '@/i18n/provider'

export function ItemsStep() {
  const { messages, format } = useI18n()
  const text = messages.requestForm
  const { values, errors } = useFormikContext<FormValues>()
  const rowsRef = useRef<HTMLUListElement>(null)
  const focusRow = useRef<number | null>(null)

  // A new row gets the focus. After a removal, the focus goes to the row before it.
  useEffect(() => {
    if (focusRow.current === null) return
    const row = rowsRef.current?.children[focusRow.current]
    row?.querySelector('input')?.focus()
    focusRow.current = null
  }, [values.items.length])

  return (
    <FieldArray name="items">
      {({ push, remove }) => (
        <>
          <ul ref={rowsRef} className="space-y-4">
            {values.items.map((_, index) => (
              // Rows have no id. The inputs are controlled, so the index is safe.
              <li key={index}>
                <fieldset className="grid items-start gap-4 rounded-md border border-line p-4 sm:grid-cols-[1fr_7rem_10rem_auto]">
                  <legend className="px-1 text-sm text-ink-muted">
                    {fillMessage(text.item, { number: index + 1 })}
                  </legend>
                  <FormField
                    name={`items[${index}].name`}
                    label={messages.requestDetails.itemName}
                  >
                    {(control) => (
                      <input {...control} type="text" maxLength={LIMITS.itemName} />
                    )}
                  </FormField>
                  <FormField
                    name={`items[${index}].quantity`}
                    label={messages.requestDetails.quantity}
                    invalidText="INVALID_QUANTITY"
                  >
                    {(control) => <input {...control} type="text" inputMode="numeric" />}
                  </FormField>
                  <FormField
                    name={`items[${index}].unitPrice`}
                    label={text.unitPrice}
                    invalidText="INVALID_PRICE"
                  >
                    {(control) => <input {...control} type="text" inputMode="decimal" />}
                  </FormField>
                  {values.items.length > 1 && (
                    <Button
                      variant="secondary"
                      aria-label={fillMessage(text.removeItem, { number: index + 1 })}
                      onClick={() => {
                        focusRow.current = Math.max(0, index - 1)
                        remove(index)
                      }}
                      className="sm:mt-6"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </Button>
                  )}
                </fieldset>
              </li>
            ))}
          </ul>

          {typeof errors.items === 'string' && (
            <FieldError id="items-error" code={errors.items} />
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <Button
              variant="secondary"
              disabled={values.items.length >= LIMITS.items}
              onClick={() => {
                focusRow.current = values.items.length
                push(EMPTY_ITEM)
              }}
            >
              <Plus aria-hidden className="size-4" />
              {text.addItem}
            </Button>
            <p className="text-ink-muted">
              {messages.requestFields.total}{' '}
              <output className="ms-1 text-lg font-semibold text-ink tabular-nums">
                {format.money(requestTotalCents(readItems(values)))}
              </output>
            </p>
          </div>
        </>
      )}
    </FieldArray>
  )
}
