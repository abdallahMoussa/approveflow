import { graphql } from '@/graphql/generated'

export const FormOptionsQuery = graphql(`
  query FormOptions {
    me {
      id
      department {
        id
      }
    }
    departments {
      id
      name
    }
  }
`)

export const ApprovalPreviewQuery = graphql(`
  query ApprovalPreview($totalCents: Int!) {
    approvalPreview(totalCents: $totalCents) {
      stage
      reason
      approver {
        id
        name
      }
    }
  }
`)

export const SaveRequestMutation = graphql(`
  mutation SaveRequest($id: ID, $input: RequestInput!) {
    saveRequest(id: $id, input: $input) {
      ...RequestDetails
    }
  }
`)
