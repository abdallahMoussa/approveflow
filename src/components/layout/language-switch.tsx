import { Languages } from 'lucide-react'
import { switchLocale } from '@/i18n/actions'
import type { Locale } from '@/i18n/locales'

// Each language is named in itself, so its readers can recognise it.
const OTHER_LANGUAGE: Record<Locale, { locale: Locale; name: string }> = {
  en: { locale: 'ar', name: 'العربية' },
  ar: { locale: 'en', name: 'English' },
}

export function LanguageSwitch({ locale }: { locale: Locale }) {
  const other = OTHER_LANGUAGE[locale]

  return (
    <form action={switchLocale}>
      <button
        type="submit"
        name="locale"
        value={other.locale}
        lang={other.locale}
        className="flex min-h-10 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-sm text-ink-muted hover:text-ink"
      >
        <Languages aria-hidden className="size-4" />
        {other.name}
      </button>
    </form>
  )
}
