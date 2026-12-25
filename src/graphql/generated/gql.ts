/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  mutation ResetDemoData {\n    resetDemoData\n  }\n": typeof types.ResetDemoDataDocument,
    "\n  query Dashboard {\n    dashboard {\n      waitingForMeCount\n      waitingForMe {\n        id\n        title\n        status\n        totalCents\n        requester {\n          id\n          name\n        }\n      }\n      pendingCount\n      changesRequestedCount\n      draftCount\n      approvedThisMonthCents\n      averageApprovalHours\n      recentActivity {\n        event {\n          id\n          type\n          at\n          actor {\n            id\n            name\n          }\n        }\n        request {\n          id\n          title\n        }\n      }\n      spendingByMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n": typeof types.DashboardDocument,
    "\n  query SpendingReport($period: ReportPeriod) {\n    spendingReport(period: $period) {\n      totalCents\n      count\n      averageApprovalHours\n      byDepartment {\n        department {\n          id\n          name\n        }\n        count\n        totalCents\n      }\n      byMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n": typeof types.SpendingReportDocument,
    "\n  query FormOptions {\n    me {\n      id\n      department {\n        id\n      }\n    }\n    departments {\n      id\n      name\n    }\n  }\n": typeof types.FormOptionsDocument,
    "\n  query ApprovalPreview($totalCents: Int!) {\n    approvalPreview(totalCents: $totalCents) {\n      stage\n      reason\n      approver {\n        id\n        name\n      }\n    }\n  }\n": typeof types.ApprovalPreviewDocument,
    "\n  mutation SaveRequest($id: ID, $input: RequestInput!) {\n    saveRequest(id: $id, input: $input) {\n      ...RequestDetails\n    }\n  }\n": typeof types.SaveRequestDocument,
    "\n  query RequestList($filter: RequestFilter, $sort: RequestSort, $page: Int) {\n    requests(filter: $filter, sort: $sort, page: $page) {\n      page\n      pageCount\n      totalCount\n      items {\n        id\n        title\n        status\n        createdAt\n        neededBy\n        totalCents\n        requester {\n          id\n          name\n        }\n        department {\n          id\n          name\n        }\n      }\n    }\n  }\n": typeof types.RequestListDocument,
    "\n  query Departments {\n    departments {\n      id\n      name\n    }\n  }\n": typeof types.DepartmentsDocument,
    "\n  fragment RequestDetails on PurchaseRequest {\n    id\n    title\n    reason\n    status\n    neededBy\n    totalCents\n    supplier\n    attachmentName\n    createdAt\n    requester {\n      id\n      name\n      jobTitle\n    }\n    department {\n      id\n      name\n    }\n    currentApprover {\n      id\n      name\n    }\n    items {\n      name\n      quantity\n      unitPriceCents\n      totalCents\n    }\n    approvalProgress {\n      stage\n      reason\n      state\n      approver {\n        id\n        name\n      }\n    }\n    activity {\n      id\n      type\n      at\n      note\n      actor {\n        id\n        name\n      }\n    }\n    allowedActions\n  }\n": typeof types.RequestDetailsFragmentDoc,
    "\n  query RequestDetails($id: ID!) {\n    request(id: $id) {\n      ...RequestDetails\n    }\n  }\n": typeof types.RequestDetailsDocument,
    "\n  mutation SubmitRequest($id: ID!) {\n    submitRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n": typeof types.SubmitRequestDocument,
    "\n  mutation ApproveRequest($id: ID!) {\n    approveRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n": typeof types.ApproveRequestDocument,
    "\n  mutation RejectRequest($id: ID!, $reason: String!) {\n    rejectRequest(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n": typeof types.RejectRequestDocument,
    "\n  mutation RequestChanges($id: ID!, $reason: String!) {\n    requestChanges(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n": typeof types.RequestChangesDocument,
    "\n  mutation CancelRequest($id: ID!) {\n    cancelRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n": typeof types.CancelRequestDocument,
    "\n  mutation AddComment($id: ID!, $body: String!) {\n    addComment(id: $id, body: $body) {\n      ...RequestDetails\n    }\n  }\n": typeof types.AddCommentDocument,
};
const documents: Documents = {
    "\n  mutation ResetDemoData {\n    resetDemoData\n  }\n": types.ResetDemoDataDocument,
    "\n  query Dashboard {\n    dashboard {\n      waitingForMeCount\n      waitingForMe {\n        id\n        title\n        status\n        totalCents\n        requester {\n          id\n          name\n        }\n      }\n      pendingCount\n      changesRequestedCount\n      draftCount\n      approvedThisMonthCents\n      averageApprovalHours\n      recentActivity {\n        event {\n          id\n          type\n          at\n          actor {\n            id\n            name\n          }\n        }\n        request {\n          id\n          title\n        }\n      }\n      spendingByMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n": types.DashboardDocument,
    "\n  query SpendingReport($period: ReportPeriod) {\n    spendingReport(period: $period) {\n      totalCents\n      count\n      averageApprovalHours\n      byDepartment {\n        department {\n          id\n          name\n        }\n        count\n        totalCents\n      }\n      byMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n": types.SpendingReportDocument,
    "\n  query FormOptions {\n    me {\n      id\n      department {\n        id\n      }\n    }\n    departments {\n      id\n      name\n    }\n  }\n": types.FormOptionsDocument,
    "\n  query ApprovalPreview($totalCents: Int!) {\n    approvalPreview(totalCents: $totalCents) {\n      stage\n      reason\n      approver {\n        id\n        name\n      }\n    }\n  }\n": types.ApprovalPreviewDocument,
    "\n  mutation SaveRequest($id: ID, $input: RequestInput!) {\n    saveRequest(id: $id, input: $input) {\n      ...RequestDetails\n    }\n  }\n": types.SaveRequestDocument,
    "\n  query RequestList($filter: RequestFilter, $sort: RequestSort, $page: Int) {\n    requests(filter: $filter, sort: $sort, page: $page) {\n      page\n      pageCount\n      totalCount\n      items {\n        id\n        title\n        status\n        createdAt\n        neededBy\n        totalCents\n        requester {\n          id\n          name\n        }\n        department {\n          id\n          name\n        }\n      }\n    }\n  }\n": types.RequestListDocument,
    "\n  query Departments {\n    departments {\n      id\n      name\n    }\n  }\n": types.DepartmentsDocument,
    "\n  fragment RequestDetails on PurchaseRequest {\n    id\n    title\n    reason\n    status\n    neededBy\n    totalCents\n    supplier\n    attachmentName\n    createdAt\n    requester {\n      id\n      name\n      jobTitle\n    }\n    department {\n      id\n      name\n    }\n    currentApprover {\n      id\n      name\n    }\n    items {\n      name\n      quantity\n      unitPriceCents\n      totalCents\n    }\n    approvalProgress {\n      stage\n      reason\n      state\n      approver {\n        id\n        name\n      }\n    }\n    activity {\n      id\n      type\n      at\n      note\n      actor {\n        id\n        name\n      }\n    }\n    allowedActions\n  }\n": types.RequestDetailsFragmentDoc,
    "\n  query RequestDetails($id: ID!) {\n    request(id: $id) {\n      ...RequestDetails\n    }\n  }\n": types.RequestDetailsDocument,
    "\n  mutation SubmitRequest($id: ID!) {\n    submitRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n": types.SubmitRequestDocument,
    "\n  mutation ApproveRequest($id: ID!) {\n    approveRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n": types.ApproveRequestDocument,
    "\n  mutation RejectRequest($id: ID!, $reason: String!) {\n    rejectRequest(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n": types.RejectRequestDocument,
    "\n  mutation RequestChanges($id: ID!, $reason: String!) {\n    requestChanges(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n": types.RequestChangesDocument,
    "\n  mutation CancelRequest($id: ID!) {\n    cancelRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n": types.CancelRequestDocument,
    "\n  mutation AddComment($id: ID!, $body: String!) {\n    addComment(id: $id, body: $body) {\n      ...RequestDetails\n    }\n  }\n": types.AddCommentDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResetDemoData {\n    resetDemoData\n  }\n"): (typeof documents)["\n  mutation ResetDemoData {\n    resetDemoData\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Dashboard {\n    dashboard {\n      waitingForMeCount\n      waitingForMe {\n        id\n        title\n        status\n        totalCents\n        requester {\n          id\n          name\n        }\n      }\n      pendingCount\n      changesRequestedCount\n      draftCount\n      approvedThisMonthCents\n      averageApprovalHours\n      recentActivity {\n        event {\n          id\n          type\n          at\n          actor {\n            id\n            name\n          }\n        }\n        request {\n          id\n          title\n        }\n      }\n      spendingByMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n"): (typeof documents)["\n  query Dashboard {\n    dashboard {\n      waitingForMeCount\n      waitingForMe {\n        id\n        title\n        status\n        totalCents\n        requester {\n          id\n          name\n        }\n      }\n      pendingCount\n      changesRequestedCount\n      draftCount\n      approvedThisMonthCents\n      averageApprovalHours\n      recentActivity {\n        event {\n          id\n          type\n          at\n          actor {\n            id\n            name\n          }\n        }\n        request {\n          id\n          title\n        }\n      }\n      spendingByMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SpendingReport($period: ReportPeriod) {\n    spendingReport(period: $period) {\n      totalCents\n      count\n      averageApprovalHours\n      byDepartment {\n        department {\n          id\n          name\n        }\n        count\n        totalCents\n      }\n      byMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n"): (typeof documents)["\n  query SpendingReport($period: ReportPeriod) {\n    spendingReport(period: $period) {\n      totalCents\n      count\n      averageApprovalHours\n      byDepartment {\n        department {\n          id\n          name\n        }\n        count\n        totalCents\n      }\n      byMonth {\n        month\n        count\n        totalCents\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query FormOptions {\n    me {\n      id\n      department {\n        id\n      }\n    }\n    departments {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query FormOptions {\n    me {\n      id\n      department {\n        id\n      }\n    }\n    departments {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ApprovalPreview($totalCents: Int!) {\n    approvalPreview(totalCents: $totalCents) {\n      stage\n      reason\n      approver {\n        id\n        name\n      }\n    }\n  }\n"): (typeof documents)["\n  query ApprovalPreview($totalCents: Int!) {\n    approvalPreview(totalCents: $totalCents) {\n      stage\n      reason\n      approver {\n        id\n        name\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SaveRequest($id: ID, $input: RequestInput!) {\n    saveRequest(id: $id, input: $input) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  mutation SaveRequest($id: ID, $input: RequestInput!) {\n    saveRequest(id: $id, input: $input) {\n      ...RequestDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RequestList($filter: RequestFilter, $sort: RequestSort, $page: Int) {\n    requests(filter: $filter, sort: $sort, page: $page) {\n      page\n      pageCount\n      totalCount\n      items {\n        id\n        title\n        status\n        createdAt\n        neededBy\n        totalCents\n        requester {\n          id\n          name\n        }\n        department {\n          id\n          name\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query RequestList($filter: RequestFilter, $sort: RequestSort, $page: Int) {\n    requests(filter: $filter, sort: $sort, page: $page) {\n      page\n      pageCount\n      totalCount\n      items {\n        id\n        title\n        status\n        createdAt\n        neededBy\n        totalCents\n        requester {\n          id\n          name\n        }\n        department {\n          id\n          name\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Departments {\n    departments {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query Departments {\n    departments {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment RequestDetails on PurchaseRequest {\n    id\n    title\n    reason\n    status\n    neededBy\n    totalCents\n    supplier\n    attachmentName\n    createdAt\n    requester {\n      id\n      name\n      jobTitle\n    }\n    department {\n      id\n      name\n    }\n    currentApprover {\n      id\n      name\n    }\n    items {\n      name\n      quantity\n      unitPriceCents\n      totalCents\n    }\n    approvalProgress {\n      stage\n      reason\n      state\n      approver {\n        id\n        name\n      }\n    }\n    activity {\n      id\n      type\n      at\n      note\n      actor {\n        id\n        name\n      }\n    }\n    allowedActions\n  }\n"): (typeof documents)["\n  fragment RequestDetails on PurchaseRequest {\n    id\n    title\n    reason\n    status\n    neededBy\n    totalCents\n    supplier\n    attachmentName\n    createdAt\n    requester {\n      id\n      name\n      jobTitle\n    }\n    department {\n      id\n      name\n    }\n    currentApprover {\n      id\n      name\n    }\n    items {\n      name\n      quantity\n      unitPriceCents\n      totalCents\n    }\n    approvalProgress {\n      stage\n      reason\n      state\n      approver {\n        id\n        name\n      }\n    }\n    activity {\n      id\n      type\n      at\n      note\n      actor {\n        id\n        name\n      }\n    }\n    allowedActions\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RequestDetails($id: ID!) {\n    request(id: $id) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  query RequestDetails($id: ID!) {\n    request(id: $id) {\n      ...RequestDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SubmitRequest($id: ID!) {\n    submitRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  mutation SubmitRequest($id: ID!) {\n    submitRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ApproveRequest($id: ID!) {\n    approveRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  mutation ApproveRequest($id: ID!) {\n    approveRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RejectRequest($id: ID!, $reason: String!) {\n    rejectRequest(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  mutation RejectRequest($id: ID!, $reason: String!) {\n    rejectRequest(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RequestChanges($id: ID!, $reason: String!) {\n    requestChanges(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  mutation RequestChanges($id: ID!, $reason: String!) {\n    requestChanges(id: $id, reason: $reason) {\n      ...RequestDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelRequest($id: ID!) {\n    cancelRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  mutation CancelRequest($id: ID!) {\n    cancelRequest(id: $id) {\n      ...RequestDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddComment($id: ID!, $body: String!) {\n    addComment(id: $id, body: $body) {\n      ...RequestDetails\n    }\n  }\n"): (typeof documents)["\n  mutation AddComment($id: ID!, $body: String!) {\n    addComment(id: $id, body: $body) {\n      ...RequestDetails\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;