import { buildSeedRequests } from './seed/requests'
import { buildSpendingCsv } from './spending-csv'
import { findApproved, summarizeSpending } from '@/domain/spending'
import { ar } from '@/i18n/messages/ar'
import { en } from '@/i18n/messages/en'

const seed = buildSeedRequests('2026-06-15')

describe('buildSpendingCsv', () => {
  it.each([{}, { from: '2026-01-01', to: '2026-03-31' }])(
    'matches the report for the period %j',
    (period) => {
      const approved = findApproved(seed, period)
      const report = summarizeSpending(approved)
      const [header, ...lines] = buildSpendingCsv(approved, 'en', en).trim().split('\r\n')

      expect(header).toBe(
        'Number,Title,Requester,Department,Supplier,Approved on,Total in USD',
      )
      expect(lines).toHaveLength(report.count)
      const cents = lines.map((line) => Math.round(Number(line.split(',').at(-1)) * 100))
      expect(cents.reduce((sum, value) => sum + value, 0)).toBe(report.totalCents)
    },
  )

  it('uses the language of the visitor', () => {
    expect(buildSpendingCsv(findApproved(seed, {}), 'ar', ar)).toMatch(/^الرقم,العنوان/)
  })
})
