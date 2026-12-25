'use client'

import { FIELD_STYLES, LABEL_STYLES } from './field-styles'

export function DateField({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  value: string
  min?: string
  max?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_STYLES}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        className={FIELD_STYLES}
      />
    </div>
  )
}
