import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonStyles } from '@/components/ui/button'
import { getI18n } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).messages.notFound.title }
}

export default async function NotFound() {
  const { notFound } = (await getI18n()).messages

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-start justify-center px-4 py-16">
      <p className="text-sm font-medium text-ink-muted">{notFound.code}</p>
      <h1 className="mt-2 text-2xl font-semibold">{notFound.heading}</h1>
      <p className="mt-2 text-ink-muted">{notFound.body}</p>
      <Link href="/dashboard" className={`mt-6 ${buttonStyles('primary')}`}>
        {notFound.action}
      </Link>
    </main>
  )
}
