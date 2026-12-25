import { Fragment, type ReactNode } from 'react'
import { AppHeader } from '@/components/layout/app-header'
import { DataProvider } from '@/graphql/data-provider'
import { getI18n } from '@/i18n/server'
import { requireCurrentUser } from '@/server/session'

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const user = await requireCurrentUser()
  const { locale, messages } = await getI18n()
  const viewerKey = `${user.id}-${locale}`

  return (
    <DataProvider viewerKey={viewerKey}>
      <a
        href="#main"
        className="sr-only z-20 rounded-md bg-accent px-4 py-3 text-sm font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:start-2"
      >
        {messages.skipToContent}
      </a>
      <AppHeader name={user.name[locale]} role={user.role} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-6"
      >
        {/* A new viewer starts with fresh pages. The header keeps its focus. */}
        <Fragment key={viewerKey}>{children}</Fragment>
      </main>
    </DataProvider>
  )
}
