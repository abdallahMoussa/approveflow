import { graphql } from '@/graphql/generated'

export const SpendingReportQuery = graphql(`
  query SpendingReport($period: ReportPeriod) {
    spendingReport(period: $period) {
      totalCents
      count
      averageApprovalHours
      byDepartment {
        department {
          id
          name
        }
        count
        totalCents
      }
      byMonth {
        month
        count
        totalCents
      }
    }
  }
`)
