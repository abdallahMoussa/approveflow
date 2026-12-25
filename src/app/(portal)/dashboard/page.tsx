import { Check } from 'lucide-react'
import type { Metadata } from 'next'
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
      <h1 className="text-2xl font-semibold">{messages.dashboard.title}</h1>
      <p className="mt-1 text-ink-muted">
        {user.name[locale]} · {user.jobTitle[locale]}
      </p>

      <section className="mt-8 max-w-xl rounded-lg border border-line bg-surface p-5">
        <h2 className="font-semibold">{messages.dashboard.access[user.role]}</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {messages.capabilities[user.role].map((capability) => (
            <li key={capability} className="flex gap-2">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
              {capability}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
