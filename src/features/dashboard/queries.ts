import { graphql } from '@/graphql/generated'

export const DashboardQuery = graphql(`
  query Dashboard {
    dashboard {
      waitingForMeCount
      waitingForMe {
        id
        title
        status
        totalCents
        requester {
          id
          name
        }
      }
      pendingCount
      changesRequestedCount
      draftCount
      approvedThisMonthCents
      averageApprovalHours
      recentActivity {
        event {
          id
          type
          at
          actor {
            id
            name
          }
        }
        request {
          id
          title
        }
      }
      spendingByMonth {
        month
        count
        totalCents
      }
    }
  }
`)
