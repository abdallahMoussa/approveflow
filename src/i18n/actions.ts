'use server'

import { cookies } from 'next/headers'
import { isLocale, LOCALE_COOKIE } from './locales'

const ONE_YEAR = 60 * 60 * 24 * 365

/** Setting the cookie makes Next.js render the current page again in the new language. */
export async function switchLocale(formData: FormData): Promise<void> {
  const locale = formData.get('locale')
  if (!isLocale(locale)) throw new Error('Unknown locale')

  const cookieStore = await cookies()
  cookieStore.set(LOCALE_COOKIE, locale, { maxAge: ONE_YEAR, sameSite: 'lax', path: '/' })
}
