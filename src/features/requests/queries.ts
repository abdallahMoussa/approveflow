import { graphql } from '@/graphql/generated'

export const RequestListQuery = graphql(`
  query RequestList($filter: RequestFilter, $sort: RequestSort, $page: Int) {
    requests(filter: $filter, sort: $sort, page: $page) {
      page
      pageCount
      totalCount
      items {
        id
        title
        status
        createdAt
        neededBy
        totalCents
        requester {
          id
          name
        }
        department {
          id
          name
        }
      }
    }
  }
`)

export const DepartmentsQuery = graphql(`
  query Departments {
    departments {
      id
      name
    }
  }
`)

export const RequestDetailsFragment = graphql(`
  fragment RequestDetails on PurchaseRequest {
    id
    title
    reason
    status
    neededBy
    totalCents
    supplier
    attachmentName
    createdAt
    requester {
      id
      name
      jobTitle
    }
    department {
      id
      name
    }
    currentApprover {
      id
      name
    }
    items {
      name
      quantity
      unitPriceCents
      totalCents
    }
    approvalProgress {
      stage
      reason
      state
      approver {
        id
        name
      }
    }
    activity {
      id
      type
      at
      note
      actor {
        id
        name
      }
    }
    allowedActions
  }
`)

export const RequestDetailsQuery = graphql(`
  query RequestDetails($id: ID!) {
    request(id: $id) {
      ...RequestDetails
    }
  }
`)

export const SubmitRequestMutation = graphql(`
  mutation SubmitRequest($id: ID!) {
    submitRequest(id: $id) {
      ...RequestDetails
    }
  }
`)

export const ApproveRequestMutation = graphql(`
  mutation ApproveRequest($id: ID!) {
    approveRequest(id: $id) {
      ...RequestDetails
    }
  }
`)

export const RejectRequestMutation = graphql(`
  mutation RejectRequest($id: ID!, $reason: String!) {
    rejectRequest(id: $id, reason: $reason) {
      ...RequestDetails
    }
  }
`)

export const RequestChangesMutation = graphql(`
  mutation RequestChanges($id: ID!, $reason: String!) {
    requestChanges(id: $id, reason: $reason) {
      ...RequestDetails
    }
  }
`)

export const CancelRequestMutation = graphql(`
  mutation CancelRequest($id: ID!) {
    cancelRequest(id: $id) {
      ...RequestDetails
    }
  }
`)

export const AddCommentMutation = graphql(`
  mutation AddComment($id: ID!, $body: String!) {
    addComment(id: $id, body: $body) {
      ...RequestDetails
    }
  }
`)
