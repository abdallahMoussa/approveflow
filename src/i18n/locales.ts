export const LOCALES = ['en', 'ar'] as const

export type Locale = (typeof LOCALES)[number]

/** Text that belongs to the data, such as a job title, in every language. */
export type LocalizedText = Record<Locale, string>

export const LOCALE_COOKIE = 'approveflow_locale'

export const TEXT_DIRECTION: Record<Locale, 'ltr' | 'rtl'> = { en: 'ltr', ar: 'rtl' }

export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value)
}

/** Demo data has a text per language. Text typed by a visitor is returned as typed. */
export function localize(text: string | LocalizedText, locale: Locale): string {
  return typeof text === 'string' ? text : text[locale]
}
