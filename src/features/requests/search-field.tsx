'use client'

import { useEffect, useState } from 'react'
import { FIELD_STYLES, LABEL_STYLES } from '@/components/ui/field-styles'
import { useI18n } from '@/i18n/provider'

const DELAY = 300

/** Keeps the typed text locally and reports it when the visitor pauses. */
export function SearchField({
  value,
  onSearch,
}: {
  value: string
  onSearch: (search: string) => void
}) {
  const { requestList } = useI18n().messages
  const [text, setText] = useState(value)
  const [lastValue, setLastValue] = useState(value)

  // The value changed from outside, for example with the back button.
  if (value !== lastValue) {
    setLastValue(value)
    if (value !== text.trim()) setText(value)
  }

  useEffect(() => {
    if (text.trim() === value) return
    const timer = setTimeout(() => onSearch(text.trim()), DELAY)
    return () => clearTimeout(timer)
  }, [text, value, onSearch])

  return (
    <div>
      <label htmlFor="search" className={LABEL_STYLES}>
        {requestList.search}
      </label>
      <input
        id="search"
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={requestList.searchHint}
        className={FIELD_STYLES}
      />
    </div>
  )
}
