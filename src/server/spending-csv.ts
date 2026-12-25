import { getDepartment, getUser } from './seed/directory'
import { toCsv } from '@/domain/csv'
import type { ApprovedRequest } from '@/domain/spending'
import { requestTotalCents } from '@/domain/totals'
import { localize, type Locale } from '@/i18n/locales'
import type { Messages } from '@/i18n/messages/en'

/** One line for each approved request. */
export function buildSpendingCsv(
  approved: readonly ApprovedRequest[],
  locale: Locale,
  { requestFields: fields, reports }: Messages,
): string {
  const header = [
    fields.id,
    fields.title,
    fields.requester,
    fields.department,
    fields.supplier,
    reports.csvApprovedAt,
    reports.csvTotal,
  ]
  const rows = approved.map(({ request, approvedAt }) => [
    request.id,
    localize(request.title, locale),
    localize(getUser(request.requesterId).name, locale),
    localize(getDepartment(request.departmentId).name, locale),
    localize(request.supplier, locale),
    approvedAt.slice(0, 10),
    (requestTotalCents(request.items) / 100).toFixed(2),
  ])
  return toCsv([header, ...rows])
}
