import { cookies } from 'next/headers'
import { isLocale, LOCALE_COOKIE, type Locale } from './locales'
import { ar } from './messages/ar'
import { en, type Messages } from './messages/en'

const MESSAGES: Record<Locale, Messages> = { en, ar }

export async function getI18n(): Promise<{ locale: Locale; messages: Messages }> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value
  const locale = isLocale(saved) ? saved : 'en'
  return { locale, messages: MESSAGES[locale] }
}
