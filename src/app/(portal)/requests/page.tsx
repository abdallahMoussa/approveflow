import { Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonStyles } from '@/components/ui/button'
import { RequestList } from '@/features/requests/request-list'
import { getI18n } from '@/i18n/server'
import { requireCurrentUser } from '@/server/session'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).messages.requestList.title }
}

export default async function RequestsPage() {
  await requireCurrentUser()
  const { messages } = await getI18n()

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{messages.requestList.title}</h1>
        <Link href="/requests/new" className={buttonStyles('primary')}>
          <Plus aria-hidden className="size-4" />
          {messages.requestForm.newTitle}
        </Link>
      </div>
      <RequestList />
    </>
  )
}
