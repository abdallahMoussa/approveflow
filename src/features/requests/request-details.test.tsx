import { MockLink } from '@apollo/client/testing'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GraphQLError } from 'graphql'
import {
  ApproveRequestMutation,
  RejectRequestMutation,
  RequestDetailsQuery,
} from './queries'
import { RequestDetails } from './request-details'
import { PENDING_REQUEST } from './test-request'
import type { RequestAction } from '@/domain/permissions'
import { renderWithProviders } from '@/test-utils'

function answerWith(request: object | null): MockLink.MockedResponse {
  return {
    request: { query: RequestDetailsQuery, variables: { id: 'PR-1' } },
    result: { data: { request } },
  }
}

function setup(...mocks: MockLink.MockedResponse[]) {
  renderWithProviders(<RequestDetails id="PR-1" />, { mocks })
  return userEvent.setup()
}

const heading = () => screen.findByRole('heading', { level: 1 })
const actions = () => screen.getByRole('region', { name: 'Actions' })
const actionNames = () =>
  within(actions())
    .queryAllByRole('button')
    .map((button) => button.textContent)

describe('RequestDetails', () => {
  it('shows a loading state and then the request', async () => {
    setup(answerWith(PENDING_REQUEST))
    expect(screen.getByText('Loading the request')).toBeInTheDocument()

    expect(await heading()).toHaveTextContent('Workstations')
    expect(screen.getAllByText('$7,180.00')).toHaveLength(2)
    expect(screen.getByText('Waiting for manager')).toBeInTheDocument()
  })

  it('explains when the request is not available', async () => {
    setup(answerWith(null))
    expect(await heading()).toHaveTextContent('This request is not available')
  })

  it('offers a retry after a failed load', async () => {
    const { request } = answerWith(null)
    const user = setup(
      { request, error: new Error('offline') },
      answerWith(PENDING_REQUEST),
    )

    await user.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(await heading()).toHaveTextContent('Workstations')
  })
})

describe('actions for each role', () => {
  const cases: [string, RequestAction[], string[]][] = [
    [
      'the approver',
      ['approve', 'reject', 'request_changes', 'comment'],
      ['Approve', 'Ask for changes', 'Reject'],
    ],
    ['the requester', ['cancel', 'comment'], ['Cancel request']],
    ['an admin who only looks', ['comment'], []],
  ]

  it.each(cases)('shows %s only what is allowed', async (_, allowedActions, expected) => {
    setup(answerWith({ ...PENDING_REQUEST, allowedActions }))
    await heading()
    expect(actionNames()).toEqual(expected)
  })
})

describe('deciding', () => {
  const approve = { query: ApproveRequestMutation, variables: { id: 'PR-1' } }

  it('updates the screen before the server answers', async () => {
    const user = setup(answerWith(PENDING_REQUEST), {
      request: approve,
      delay: Infinity,
      result: {},
    })
    await user.click(await screen.findByRole('button', { name: 'Approve' }))

    expect(screen.getByText('Waiting for admin')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
  })

  it.each([
    [
      'refuses',
      {
        result: {
          errors: [new GraphQLError('FORBIDDEN', { extensions: { code: 'FORBIDDEN' } })],
        },
      },
      'You can no longer do this. The request may have changed.',
    ],
    [
      'cannot be reached',
      { error: new Error('offline') },
      'The server could not be reached. Check your connection and try again.',
    ],
  ])('rolls back when the server %s', async (_, response, message) => {
    const user = setup(answerWith(PENDING_REQUEST), {
      request: approve,
      delay: 20,
      ...response,
    })
    await user.click(await screen.findByRole('button', { name: 'Approve' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(message)
    expect(alert).toHaveFocus()
    expect(screen.getByText('Waiting for manager')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Approve' })).toBeEnabled()
  })

  it('blocks a rejection without a reason', async () => {
    const user = setup(answerWith(PENDING_REQUEST))
    await user.click(await screen.findByRole('button', { name: 'Reject' }))
    const field = screen.getByRole('textbox', { name: 'Why do you reject this request?' })
    expect(field).toHaveFocus()

    await user.type(field, '   ')
    await user.click(screen.getByRole('button', { name: 'Reject' }))

    expect(field).toBeInvalid()
    expect(field).toHaveAccessibleDescription('Enter a reason.')
    expect(field).toHaveFocus()
    expect(screen.getByText('Waiting for manager')).toBeInTheDocument()
  })

  it('keeps the typed reason when the server refuses', async () => {
    const user = setup(answerWith(PENDING_REQUEST), {
      request: {
        query: RejectRequestMutation,
        variables: { id: 'PR-1', reason: 'No budget' },
      },
      delay: 20,
      error: new Error('offline'),
    })
    await user.click(await screen.findByRole('button', { name: 'Reject' }))
    await user.type(screen.getByRole('textbox', { name: /why/i }), 'No budget')
    await user.click(screen.getByRole('button', { name: 'Reject' }))

    await screen.findByRole('alert')
    expect(screen.getByRole('textbox', { name: /why/i })).toHaveValue('No budget')
  })
})
