export const typeDefs = /* GraphQL */ `
  enum Role {
    employee
    manager
    admin
  }

  enum RequestStatus {
    draft
    pending_manager
    pending_admin
    changes_requested
    approved
    rejected
    cancelled
  }

  enum RequestAction {
    edit
    submit
    approve
    reject
    request_changes
    cancel
    comment
  }

  enum ActivityType {
    created
    edited
    submitted
    approved
    rejected
    changes_requested
    cancelled
    commented
  }

  enum ApprovalStage {
    manager
    admin
  }

  enum ApproverReason {
    manager
    backup_for_manager
    no_manager
    no_manager_available
    above_limit
  }

  enum StepState {
    approved
    current
    rejected
    changes_requested
    not_reached
  }

  enum RequestSortField {
    created_at
    needed_by
    total
    title
  }

  enum SortDirection {
    asc
    desc
  }

  type Department {
    id: ID!
    name: String!
  }

  type User {
    id: ID!
    name: String!
    jobTitle: String!
    role: Role!
    department: Department!
    isAway: Boolean!
  }

  type LineItem {
    name: String!
    quantity: Int!
    unitPriceCents: Int!
    totalCents: Int!
  }

  type ActivityEvent {
    id: ID!
    type: ActivityType!
    actor: User!
    "ISO 8601 time in UTC."
    at: String!
    "The reason or the comment."
    note: String
  }

  "A step before the request is submitted."
  type ApprovalStep {
    stage: ApprovalStage!
    approver: User!
    reason: ApproverReason!
  }

  "A step of an existing request, with its state."
  type ApprovalProgressStep {
    stage: ApprovalStage!
    approver: User!
    reason: ApproverReason!
    state: StepState!
  }

  type PurchaseRequest {
    id: ID!
    title: String!
    reason: String!
    status: RequestStatus!
    requester: User!
    department: Department!
    "Calendar date, YYYY-MM-DD."
    neededBy: String
    items: [LineItem!]!
    totalCents: Int!
    supplier: String!
    attachmentName: String
    createdAt: String!
    submittedAt: String
    currentApprover: User
    approvalProgress: [ApprovalProgressStep!]!
    "Oldest first. Comments are included."
    activity: [ActivityEvent!]!
    "What the current user may do with this request now."
    allowedActions: [RequestAction!]!
  }

  type RequestPage {
    items: [PurchaseRequest!]!
    page: Int!
    pageCount: Int!
    totalCount: Int!
  }

  type MonthlySpending {
    "YYYY-MM."
    month: String!
    count: Int!
    "Sums are Float, because they can be larger than a 32-bit integer."
    totalCents: Float!
  }

  type DepartmentSpending {
    department: Department!
    count: Int!
    totalCents: Float!
  }

  type RecentActivity {
    event: ActivityEvent!
    request: PurchaseRequest!
  }

  "A summary of the requests that the current user may see."
  type Dashboard {
    waitingForMeCount: Int!
    "The oldest first, up to five."
    waitingForMe: [PurchaseRequest!]!
    pendingCount: Int!
    changesRequestedCount: Int!
    draftCount: Int!
    approvedThisMonthCents: Float!
    averageApprovalHours: Float
    recentActivity: [RecentActivity!]!
    "The last 12 months, including months without spending."
    spendingByMonth: [MonthlySpending!]!
  }

  "Approved requests of all departments. Admins only."
  type SpendingReport {
    totalCents: Float!
    count: Int!
    averageApprovalHours: Float
    byDepartment: [DepartmentSpending!]!
    byMonth: [MonthlySpending!]!
  }

  "Calendar dates of the final approval, YYYY-MM-DD. Both ends are included."
  input ReportPeriod {
    from: String
    to: String
  }

  input RequestFilter {
    search: String
    statuses: [RequestStatus!]
    departmentId: ID
    "Calendar date, YYYY-MM-DD, included."
    createdFrom: String
    "Calendar date, YYYY-MM-DD, included."
    createdTo: String
  }

  input RequestSort {
    field: RequestSortField!
    direction: SortDirection!
  }

  input LineItemInput {
    name: String!
    quantity: Int!
    unitPriceCents: Int!
  }

  input RequestInput {
    title: String!
    departmentId: ID!
    neededBy: String
    reason: String!
    items: [LineItemInput!]!
    supplier: String!
    attachmentName: String
  }

  type Query {
    me: User!
    departments: [Department!]!
    "Only the requests that the current user may see."
    requests(
      filter: RequestFilter
      sort: RequestSort
      page: Int = 1
      pageSize: Int = 10
    ): RequestPage!
    "Null when the request does not exist or the current user may not see it."
    request(id: ID!): PurchaseRequest
    "Who would approve a new request of the current user with this total."
    approvalPreview(totalCents: Int!): [ApprovalStep!]!
    dashboard: Dashboard!
    spendingReport(period: ReportPeriod): SpendingReport!
  }

  type Mutation {
    "Creates a draft, or updates the request with this id."
    saveRequest(id: ID, input: RequestInput!): PurchaseRequest!
    submitRequest(id: ID!): PurchaseRequest!
    approveRequest(id: ID!): PurchaseRequest!
    rejectRequest(id: ID!, reason: String!): PurchaseRequest!
    requestChanges(id: ID!, reason: String!): PurchaseRequest!
    cancelRequest(id: ID!): PurchaseRequest!
    addComment(id: ID!, body: String!): PurchaseRequest!
    "Removes every change of this visitor."
    resetDemoData: Boolean!
  }
`
