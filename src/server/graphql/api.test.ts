import { graphql } from 'graphql'
import { createSchema } from 'graphql-yoga'
import type { GraphQLContext } from './context'
import { resolvers } from './resolvers'
import { typeDefs } from './schema'
import type { PurchaseRequest } from '@/domain/types'
import type { Locale } from '@/i18n/locales'
import { createRequestStore } from '@/server/request-store'
import { findUser } from '@/server/seed/directory'
import { buildSeedRequests } from '@/server/seed/requests'

const NOW = '2026-06-15T10:00:00.000Z'
const seed = buildSeedRequests('2026-06-15')
const schema = createSchema<GraphQLContext>({ typeDefs, resolvers })

/** One visitor who can call the API as different people. */
function visitor() {
  const store = createRequestStore({
    seed,
    baseDate: '2026-06-15',
    changes: null,
    persist: () => {},
  })
  return async (
    userId: string | null,
    source: string,
    variableValues: Record<string, unknown> = {},
    locale: Locale = 'en',
  ) => {
    const currentUser = userId ? findUser(userId) : null
    const result = await graphql({
      schema,
      source,
      variableValues,
      contextValue: { currentUser, locale, store, now: NOW },
    })
    // A plain copy, because GraphQL returns objects without a prototype.
    const data: unknown = JSON.parse(JSON.stringify(result.data ?? null))
    return { data, code: result.errors?.[0]?.extensions.code, errors: result.errors }
  }
}

function seeded(test: (request: PurchaseRequest) => boolean): string {
  const request = seed.find(test)
  if (!request) throw new Error('The demo data has no such request')
  return request.id
}

const ONE = 'query ($id: ID!) { request(id: $id) { id } }'
const IDS = '{ requests(pageSize: 50) { totalCount items { requester { id } status } } }'
const APPROVE =
  'mutation ($id: ID!) { approveRequest(id: $id) { status currentApprover { id } } }'
const REJECT =
  'mutation ($id: ID!, $reason: String!) { rejectRequest(id: $id, reason: $reason) { status } }'
const SAVE =
  'mutation ($id: ID, $input: RequestInput!) { saveRequest(id: $id, input: $input) { id status title } }'
const SUBMIT =
  'mutation ($id: ID!) { submitRequest(id: $id) { status currentApprover { id } } }'

const input = {
  title: 'Standing lamp',
  departmentId: 'design',
  neededBy: '2026-07-01',
  reason: 'The corner desk is dark',
  items: [{ name: 'Lamp', quantity: 1, unitPriceCents: 120_00 }],
  supplier: 'Fjord Supply',
}

const marketingPending = seeded(
  (request) =>
    request.requesterId === 'user-noah' && request.status === 'pending_manager',
)
const mayaPending = seeded(
  (request) =>
    request.requesterId === 'user-maya' && request.status === 'pending_manager',
)

describe('signed-out calls', () => {
  it.each(['{ me { id } }', '{ departments { id } }', IDS, 'mutation { resetDemoData }'])(
    'refuses %s',
    async (source) => {
      expect((await visitor()(null, source)).code).toBe('UNAUTHENTICATED')
    },
  )
})

describe('reading requests', () => {
  it('gives an employee only their own', async () => {
    const { data } = await visitor()('user-maya', IDS)
    const { requests } = data as {
      requests: { items: { requester: { id: string } }[] }
    }
    expect(requests.items.length).toBeGreaterThan(0)
    expect(requests.items.every(({ requester }) => requester.id === 'user-maya')).toBe(
      true,
    )
  })

  it("does not give a manager another team's request", async () => {
    const call = visitor()
    expect((await call('user-tomas', ONE, { id: marketingPending })).data).toEqual({
      request: null,
    })
    expect((await call('user-owen', ONE, { id: marketingPending })).data).toEqual({
      request: { id: marketingPending },
    })
  })

  it("does not give an employee a colleague's request", async () => {
    const { data } = await visitor()('user-jonas', ONE, { id: mayaPending })
    expect(data).toEqual({ request: null })
  })

  it("gives an admin everything except other people's drafts", async () => {
    const draft = seeded(({ status }) => status === 'draft')
    const call = visitor()
    const { data } = await call('user-ines', IDS)
    expect(data).toMatchObject({ requests: { totalCount: 59 } })
    expect((await call('user-ines', ONE, { id: draft })).data).toEqual({ request: null })
  })

  it('answers in the language of the visitor', async () => {
    const source = 'query ($id: ID!) { request(id: $id) { title requester { name } } }'
    const { data } = await visitor()('user-maya', source, { id: mayaPending }, 'ar')
    expect(data).toEqual({
      request: {
        title: 'جلسات اختبار سهولة الاستخدام',
        requester: { name: 'مايا ليندكفيست' },
      },
    })
  })
})

describe('changing requests', () => {
  it("does not let a manager decide about another team's request", async () => {
    const call = visitor()
    expect((await call('user-tomas', APPROVE, { id: marketingPending })).code).toBe(
      'NOT_FOUND',
    )
    expect(
      (await call('user-tomas', REJECT, { id: marketingPending, reason: 'No' })).code,
    ).toBe('NOT_FOUND')
  })

  it('does not let the requester approve', async () => {
    expect((await visitor()('user-maya', APPROVE, { id: mayaPending })).code).toBe(
      'FORBIDDEN',
    )
  })

  it('refuses a rejection without a reason and leaves the request pending', async () => {
    const call = visitor()
    const { code } = await call('user-tomas', REJECT, { id: mayaPending, reason: '  ' })
    expect(code).toBe('REASON_REQUIRED')

    const source = 'query ($id: ID!) { request(id: $id) { status } }'
    expect((await call('user-tomas', source, { id: mayaPending })).data).toEqual({
      request: { status: 'pending_manager' },
    })
  })

  it('takes a large request from draft to approved through both approvers', async () => {
    const call = visitor()
    const large = {
      ...input,
      items: [{ name: 'Lamp', quantity: 1, unitPriceCents: 5_000_01 }],
    }
    const saved = await call('user-maya', SAVE, { input: large })
    expect(saved.data).toEqual({
      saveRequest: { id: 'PR-1061', status: 'draft', title: 'Standing lamp' },
    })

    const id = 'PR-1061'
    expect((await call('user-maya', SUBMIT, { id })).data).toEqual({
      submitRequest: { status: 'pending_manager', currentApprover: { id: 'user-tomas' } },
    })
    expect((await call('user-ines', APPROVE, { id })).code).toBe('FORBIDDEN')
    expect((await call('user-tomas', APPROVE, { id })).data).toEqual({
      approveRequest: { status: 'pending_admin', currentApprover: { id: 'user-ines' } },
    })
    expect((await call('user-ines', APPROVE, { id })).data).toEqual({
      approveRequest: { status: 'approved', currentApprover: null },
    })
    expect((await call('user-ines', APPROVE, { id })).code).toBe('FORBIDDEN')
  })

  it('sends a request from the team of an absent manager to the backup', async () => {
    const call = visitor()
    await call('user-priya', SAVE, { input })
    expect((await call('user-priya', SUBMIT, { id: 'PR-1061' })).data).toMatchObject({
      submitRequest: { currentApprover: { id: 'user-tomas' } },
    })
  })

  it('saves an unfinished draft but does not submit it', async () => {
    const call = visitor()
    const unfinished = { ...input, reason: '', neededBy: null }
    expect((await call('user-maya', SAVE, { input: unfinished })).code).toBeUndefined()

    const { errors } = await call('user-maya', SUBMIT, { id: 'PR-1061' })
    expect(errors?.[0]?.extensions).toEqual({
      code: 'VALIDATION_FAILED',
      fields: expect.arrayContaining([
        { path: 'reason', code: 'REQUIRED' },
        { path: 'neededBy', code: 'REQUIRED' },
      ]),
    })
  })

  it('refuses an unknown department', async () => {
    const { code } = await visitor()('user-maya', SAVE, {
      input: { ...input, departmentId: 'secret' },
    })
    expect(code).toBe('VALIDATION_FAILED')
  })
})

describe('spending report', () => {
  const source = '{ spendingReport { count totalCents } }'

  it('is for admins only', async () => {
    const call = visitor()
    expect((await call('user-maya', source)).code).toBe('FORBIDDEN')
    expect((await call('user-tomas', source)).code).toBe('FORBIDDEN')
    const approvedCount = seed.filter(({ status }) => status === 'approved').length
    expect((await call('user-ines', source)).data).toMatchObject({
      spendingReport: { count: approvedCount },
    })
  })
})

describe('approval preview', () => {
  it('explains who approves and why', async () => {
    const source =
      '{ approvalPreview(totalCents: 500001) { stage reason approver { id } } }'
    expect((await visitor()('user-maya', source)).data).toEqual({
      approvalPreview: [
        { stage: 'manager', reason: 'manager', approver: { id: 'user-tomas' } },
        { stage: 'admin', reason: 'above_limit', approver: { id: 'user-ines' } },
      ],
    })
  })
})
