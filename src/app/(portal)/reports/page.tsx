import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { SpendingReport } from '@/features/reports/spending-report'
import { getI18n } from '@/i18n/server'
import { requireCurrentUser } from '@/server/session'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).messages.reports.title }
}

export default async function ReportsPage() {
  // The API refuses other roles too. This only avoids showing them an empty page.
  const user = await requireCurrentUser()
  if (user.role !== 'admin') redirect('/dashboard')
  const { messages } = await getI18n()

  return (
    <>
      <h1 className="text-2xl font-semibold">{messages.reports.title}</h1>
      <SpendingReport />
    </>
  )
}
