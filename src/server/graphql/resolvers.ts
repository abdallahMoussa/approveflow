import type { GraphQLContext } from './context'
import { apiError, withApiErrors } from './errors'
import type { Resolvers } from './resolver-types'
import { getApprovalRoute } from '@/domain/approval'
import { getApprovalProgress } from '@/domain/approval-progress'
import { buildDashboard } from '@/domain/dashboard'
import { canView, getAllowedActions } from '@/domain/permissions'
import {
  addComment,
  approveRequest,
  cancelRequest,
  createDraft,
  editRequest,
  rejectRequest,
  requestChanges,
  submitRequest,
  type ActionContext,
} from '@/domain/request-actions'
import { filterRequests, paginate, sortRequests } from '@/domain/request-query'
import { draftSchema, findFieldErrors, submitSchema } from '@/domain/request-schema'
import { findApproved, summarizeSpending } from '@/domain/spending'
import { lineTotalCents, requestTotalCents } from '@/domain/totals'
import type { PurchaseRequest, RequestContent, User } from '@/domain/types'
import { localize } from '@/i18n/locales'
import { DEPARTMENTS, getDepartment, getUser, USERS } from '@/server/seed/directory'

const MAX_PAGE_SIZE = 50

function requireUser({ currentUser }: GraphQLContext): User {
  if (!currentUser) throw apiError('UNAUTHENTICATED')
  return currentUser
}

/**
 * Every read of a single request goes through here. A hidden request looks the same as
 * a missing one, so the API does not reveal which request numbers exist.
 */
function findVisible(id: string, context: GraphQLContext): PurchaseRequest | null {
  const user = requireUser(context)
  const request = context.store.find(id)
  return request && canView(user, request, USERS) ? request : null
}

/** Every change of an existing request goes through here. */
function changeRequest(
  id: string,
  context: GraphQLContext,
  change: (request: PurchaseRequest, action: ActionContext) => PurchaseRequest,
): PurchaseRequest {
  const request = findVisible(id, context)
  if (!request) throw apiError('NOT_FOUND')

  return withApiErrors(() => {
    const updated = change(request, actionContext(context))
    context.store.save(updated)
    return updated
  })
}

function actionContext(context: GraphQLContext): ActionContext {
  return { actor: requireUser(context), users: USERS, now: context.now }
}

function assertValid(schema: Parameters<typeof findFieldErrors>[0], value: unknown) {
  const errors = findFieldErrors(schema, value)
  if (errors.length > 0) throw apiError('VALIDATION_FAILED', errors)
}

export const resolvers: Resolvers = {
  Query: {
    me: (_, __, context) => requireUser(context),
    departments: (_, __, context) => {
      requireUser(context)
      return [...DEPARTMENTS]
    },
    requests: (_, { filter, sort, page, pageSize }, context) => {
      const user = requireUser(context)
      const visible = context.store
        .all()
        .filter((request) => canView(user, request, USERS))
      const sorted = sortRequests(
        filterRequests(visible, filter ?? {}, USERS),
        sort ?? { field: 'created_at', direction: 'desc' },
        (request) => localize(request.title, context.locale),
      )
      const size = Math.min(Math.max(1, pageSize ?? 10), MAX_PAGE_SIZE)
      return paginate(sorted, page ?? 1, size)
    },
    request: (_, { id }, context) => findVisible(id, context),
    approvalPreview: (_, { totalCents }, context) => {
      const user = requireUser(context)
      return withApiErrors(() => getApprovalRoute(user, totalCents, USERS))
    },
    dashboard: (_, __, context) => {
      const user = requireUser(context)
      return buildDashboard(user, context.store.all(), USERS, context.now)
    },
    spendingReport: (_, { period }, context) => {
      if (requireUser(context).role !== 'admin') throw apiError('FORBIDDEN')
      return summarizeSpending(findApproved(context.store.all(), period ?? {}))
    },
  },

  Mutation: {
    saveRequest: (_, { id, input }, context) => {
      requireUser(context)
      const content: RequestContent = {
        title: input.title.trim(),
        departmentId: input.departmentId,
        neededBy: input.neededBy || null,
        reason: input.reason.trim(),
        items: input.items.map(({ name, quantity, unitPriceCents }) => ({
          name: name.trim(),
          quantity,
          unitPriceCents,
        })),
        supplier: input.supplier.trim(),
        attachmentName: input.attachmentName || null,
      }
      assertValid(draftSchema, content)
      if (!DEPARTMENTS.some((department) => department.id === content.departmentId)) {
        throw apiError('VALIDATION_FAILED', [{ path: 'departmentId', code: 'INVALID' }])
      }

      if (id) {
        return changeRequest(id, context, (request, action) =>
          editRequest(request, content, action),
        )
      }
      return withApiErrors(() => {
        const draft = createDraft(context.store.nextId(), content, actionContext(context))
        context.store.save(draft)
        return draft
      })
    },
    submitRequest: (_, { id }, context) =>
      changeRequest(id, context, (request, action) => {
        const submitted = submitRequest(request, action)
        assertValid(submitSchema(context.now.slice(0, 10)), {
          ...request,
          title: localize(request.title, context.locale),
          reason: localize(request.reason, context.locale),
          supplier: localize(request.supplier, context.locale),
          items: request.items.map((item) => ({
            ...item,
            name: localize(item.name, context.locale),
          })),
        })
        return submitted
      }),
    approveRequest: (_, { id }, context) => changeRequest(id, context, approveRequest),
    rejectRequest: (_, { id, reason }, context) =>
      changeRequest(id, context, (request, action) =>
        rejectRequest(request, reason, action),
      ),
    requestChanges: (_, { id, reason }, context) =>
      changeRequest(id, context, (request, action) =>
        requestChanges(request, reason, action),
      ),
    cancelRequest: (_, { id }, context) => changeRequest(id, context, cancelRequest),
    addComment: (_, { id, body }, context) =>
      changeRequest(id, context, (request, action) => addComment(request, body, action)),
    resetDemoData: (_, __, context) => {
      requireUser(context)
      context.store.reset()
      return true
    },
  },

  DepartmentSpending: {
    department: ({ departmentId }) => getDepartment(departmentId),
  },

  Department: {
    name: ({ name }, _, { locale }) => localize(name, locale),
  },

  User: {
    name: ({ name }, _, { locale }) => localize(name, locale),
    jobTitle: ({ jobTitle }, _, { locale }) => localize(jobTitle, locale),
    department: ({ departmentId }) => getDepartment(departmentId),
  },

  LineItem: {
    name: ({ name }, _, { locale }) => localize(name, locale),
    totalCents: (item) => lineTotalCents(item),
  },

  ActivityEvent: {
    actor: ({ actorId }) => getUser(actorId),
    note: ({ note }, _, { locale }) => (note === null ? null : localize(note, locale)),
  },

  ApprovalStep: {
    approver: ({ approverId }) => getUser(approverId),
  },

  ApprovalProgressStep: {
    approver: ({ approverId }) => getUser(approverId),
  },

  PurchaseRequest: {
    title: ({ title }, _, { locale }) => localize(title, locale),
    reason: ({ reason }, _, { locale }) => localize(reason, locale),
    supplier: ({ supplier }, _, { locale }) => localize(supplier, locale),
    requester: ({ requesterId }) => getUser(requesterId),
    department: ({ departmentId }) => getDepartment(departmentId),
    totalCents: ({ items }) => requestTotalCents(items),
    currentApprover: ({ currentApproverId }) =>
      currentApproverId ? getUser(currentApproverId) : null,
    approvalProgress: (request) =>
      getApprovalProgress(request, getUser(request.requesterId), USERS),
    allowedActions: (request, _, context) =>
      getAllowedActions(requireUser(context), request, USERS),
  },
}
