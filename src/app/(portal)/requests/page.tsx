import type { Metadata } from 'next'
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
      <h1 className="text-2xl font-semibold">{messages.requestList.title}</h1>
      <RequestList />
    </>
  )
}
