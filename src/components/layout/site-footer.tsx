import { LanguageSwitch } from './language-switch'
import { ThemePicker } from './theme-picker'
import type { Theme } from '@/domain/theme'
import { getI18n } from '@/i18n/server'

export async function SiteFooter({ theme }: { theme: Theme }) {
  const { locale, messages } = await getI18n()

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <p className="text-sm text-ink-muted">{messages.footer.disclaimer}</p>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSwitch locale={locale} />
          <ThemePicker initialTheme={theme} />
        </div>
      </div>
    </footer>
  )
}
