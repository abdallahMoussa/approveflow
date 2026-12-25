import type { Metadata } from 'next'
import { Cairo, Public_Sans } from 'next/font/google'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/layout/site-footer'
import { parseTheme, THEME_COOKIE } from '@/domain/theme'
import { TEXT_DIRECTION } from '@/i18n/locales'
import { I18nProvider } from '@/i18n/provider'
import { getI18n } from '@/i18n/server'
import './globals.css'

// Not preloaded, so each visitor downloads only the font of the language they use.
const publicSans = Public_Sans({
  subsets: ['latin'],
  variable: '--font-public-sans',
  preload: false,
})

const cairo = Cairo({
  subsets: ['arabic'],
  variable: '--font-cairo',
  preload: false,
})

export async function generateMetadata(): Promise<Metadata> {
  const { messages } = await getI18n()
  return {
    title: { default: 'ApproveFlow', template: '%s | ApproveFlow' },
    description: messages.appDescription,
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Reading the theme on the server avoids a flash of the wrong colours.
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value)
  const { locale, messages } = await getI18n()

  return (
    <html
      lang={locale}
      dir={TEXT_DIRECTION[locale]}
      className={`${publicSans.variable} ${cairo.variable}`}
      data-theme={theme}
      // The theme picker changes data-theme on the client.
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <I18nProvider locale={locale} messages={messages}>
          {children}
          <SiteFooter theme={theme} />
        </I18nProvider>
      </body>
    </html>
  )
}
