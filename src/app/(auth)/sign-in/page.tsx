import { Check } from 'lucide-react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/layout/logo'
import { Button } from '@/components/ui/button'
import { ROLES } from '@/domain/roles'
import { getI18n } from '@/i18n/server'
import { DEMO_USERS } from '@/server/seed/directory'
import { getCurrentUser } from '@/server/session'
import { signInAs } from '@/server/session-actions'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).messages.signIn.title }
}

export default async function SignInPage() {
  if (await getCurrentUser()) redirect('/dashboard')
  const { locale, messages } = await getI18n()

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
      <Logo />
      <h1 className="mt-8 text-2xl font-semibold">{messages.signIn.heading}</h1>
      <p className="mt-2 max-w-prose text-ink-muted">{messages.signIn.intro}</p>

      <form action={signInAs}>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {ROLES.map((role) => {
            const user = DEMO_USERS[role]
            return (
              <li
                key={role}
                className="flex flex-col rounded-lg border border-line bg-surface p-5"
              >
                <h2 className="font-semibold">{user.name[locale]}</h2>
                <p className="text-sm text-ink-muted">{user.jobTitle[locale]}</p>
                <ul className="mt-4 mb-6 space-y-2 text-sm">
                  {messages.capabilities[role].map((capability) => (
                    <li key={capability} className="flex gap-2">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
                      {capability}
                    </li>
                  ))}
                </ul>
                <Button type="submit" name="role" value={role} className="mt-auto w-full">
                  {messages.signIn.continueAs[role]}
                </Button>
              </li>
            )
          })}
        </ul>
      </form>
    </main>
  )
}
