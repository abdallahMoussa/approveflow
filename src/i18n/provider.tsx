'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { createFormatters, type Formatters } from './format'
import type { Locale } from './locales'
import type { Messages } from './messages/en'

type I18n = { locale: Locale; messages: Messages; format: Formatters }

const I18nContext = createContext<I18n | null>(null)

/** The server passes only the active language, so the other one is never downloaded. */
export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale
  messages: Messages
  children: ReactNode
}) {
  const value = useMemo(
    () => ({ locale, messages, format: createFormatters(locale) }),
    [locale, messages],
  )
  return <I18nContext value={value}>{children}</I18nContext>
}

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}
