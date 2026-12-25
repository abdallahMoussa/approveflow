import type { Metadata } from 'next'
import { NewRequest } from '@/features/request-form/new-request'
import { getI18n } from '@/i18n/server'
import { requireCurrentUser } from '@/server/session'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).messages.requestForm.newTitle }
}

export default async function NewRequestPage() {
  await requireCurrentUser()
  const { messages } = await getI18n()

  return (
    <>
      <h1 className="text-2xl font-semibold">{messages.requestForm.newTitle}</h1>
      <NewRequest />
    </>
  )
}
