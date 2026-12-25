import type { NextRequest } from 'next/server'
import { findApproved } from '@/domain/spending'
import { getI18n } from '@/i18n/server'
import { getCurrentUser } from '@/server/session'
import { buildSpendingCsv } from '@/server/spending-csv'
import { loadVisitorStore } from '@/server/visitor-store'

/** A normal link downloads this file, so it works without any script in the browser. */
export async function GET(request: NextRequest): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) return new Response('Sign in first', { status: 401 })
  if (user.role !== 'admin') return new Response('Admins only', { status: 403 })

  const { locale, messages } = await getI18n()
  const today = new Date().toISOString().slice(0, 10)
  const store = await loadVisitorStore(today)
  const { searchParams } = request.nextUrl
  const approved = findApproved(store.all(), {
    from: searchParams.get('from'),
    to: searchParams.get('to'),
  })

  // Excel needs the byte order mark to read Arabic text correctly.
  return new Response(`\uFEFF${buildSpendingCsv(approved, locale, messages)}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="approved-requests-${today}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
