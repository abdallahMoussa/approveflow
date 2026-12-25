'use client'

import { FormField } from './form-field'
import { LIMITS } from '@/domain/request-schema'
import type { FormOptionsQuery } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

export function DetailsStep({
  departments,
  today,
}: {
  departments: FormOptionsQuery['departments']
  today: string
}) {
  const { requestForm: text, requestFields: fields } = useI18n().messages

  return (
    <div className="space-y-5">
      <FormField name="title" label={fields.title} hint={text.titleHint}>
        {(control) => <input {...control} type="text" maxLength={LIMITS.title} />}
      </FormField>
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <FormField name="departmentId" label={fields.department}>
          {(control) => (
            <select {...control}>
              <option value="">{text.chooseDepartment}</option>
              {departments.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField name="neededBy" label={fields.neededBy}>
          {(control) => <input {...control} type="date" min={today} />}
        </FormField>
      </div>
      <FormField name="reason" label={text.reasonLabel}>
        {(control) => (
          <textarea
            {...control}
            rows={4}
            maxLength={LIMITS.reason}
            className={`${control.className} py-2`}
          />
        )}
      </FormField>
    </div>
  )
}
