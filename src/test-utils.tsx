import type { MockLink } from '@apollo/client/testing'
import { MockedProvider } from '@apollo/client/testing/react'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createCache } from '@/graphql/client'
import type { Locale } from '@/i18n/locales'
import { ar } from '@/i18n/messages/ar'
import { en } from '@/i18n/messages/en'
import { I18nProvider } from '@/i18n/provider'

/** Renders a component with the providers that every page has. */
export function renderWithProviders(
  children: ReactNode,
  {
    locale = 'en',
    mocks = [],
  }: { locale?: Locale; mocks?: MockLink.MockedResponse[] } = {},
) {
  return render(
    <I18nProvider locale={locale} messages={{ en, ar }[locale]}>
      <MockedProvider mocks={mocks} cache={createCache()}>
        {children}
      </MockedProvider>
    </I18nProvider>,
  )
}
