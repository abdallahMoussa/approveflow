import type { Metadata } from 'next'
import { RequestDetails } from '@/features/requests/request-details'
import { requireCurrentUser } from '@/server/session'

export async function generateMetadata({
  params,
}: PageProps<'/requests/[id]'>): Promise<Metadata> {
  return { title: (await params).id }
}

export default async function RequestPage({ params }: PageProps<'/requests/[id]'>) {
  await requireCurrentUser()
  const { id } = await params

  return <RequestDetails id={id} />
}
