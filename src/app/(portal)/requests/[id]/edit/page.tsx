import type { Metadata } from 'next'
import { EditRequest } from '@/features/request-form/edit-request'
import { getI18n } from '@/i18n/server'
import { requireCurrentUser } from '@/server/session'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).messages.requestForm.editTitle }
}

export default async function EditRequestPage({
  params,
}: PageProps<'/requests/[id]/edit'>) {
  await requireCurrentUser()
  const { id } = await params
  const { messages } = await getI18n()

  return (
    <>
      <h1 className="text-2xl font-semibold">
        {messages.requestForm.editTitle} <bdi className="text-ink-muted">{id}</bdi>
      </h1>
      <EditRequest id={id} />
    </>
  )
}
