import { Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonStyles } from '@/components/ui/button'
import { Dashboard } from '@/features/dashboard/dashboard'
import { getI18n } from '@/i18n/server'
import { requireCurrentUser } from '@/server/session'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).messages.dashboard.title }
}

export default async function DashboardPage() {
  // Layouts do not run again on client navigation, so each page checks the session too.
  const user = await requireCurrentUser()
  const { locale, messages } = await getI18n()

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{messages.dashboard.title}</h1>
          <p className="mt-1 text-ink-muted">
            {user.name[locale]} · {user.jobTitle[locale]}
          </p>
        </div>
        <Link href="/requests/new" className={buttonStyles('primary')}>
          <Plus aria-hidden className="size-4" />
          {messages.requestForm.newTitle}
        </Link>
      </div>
      <Dashboard role={user.role} />
    </>
  )
}
