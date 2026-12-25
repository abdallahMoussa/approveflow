import type { MockLink } from '@apollo/client/testing'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSearchParams } from 'next/navigation'
import { DepartmentsQuery, RequestListQuery } from './queries'
import { RequestList } from './request-list'
import { PENDING_REQUEST } from './test-request'
import { renderWithProviders } from '@/test-utils'

jest.mock('next/navigation', () => ({ useSearchParams: jest.fn() }))

const departments: MockLink.MockedResponse = {
  request: { query: DepartmentsQuery },
  result: { data: { departments: [] } },
}
const listRequest = { query: RequestListQuery, variables: () => true }

function listOf(items: object[]): MockLink.MockedResponse {
  const requests = {
    __typename: 'RequestPage',
    page: 1,
    pageCount: 1,
    totalCount: items.length,
    items,
  }
  return { request: listRequest, result: { data: { requests } } }
}

function setup(query: string, ...mocks: MockLink.MockedResponse[]) {
  jest.mocked(useSearchParams).mockReturnValue(
    // The component only reads, which both classes can do.
    new URLSearchParams(query) as ReturnType<typeof useSearchParams>,
  )
  window.history.replaceState(null, '', `/requests?${query}`)
  renderWithProviders(<RequestList />, { mocks: [departments, ...mocks] })
  return userEvent.setup()
}

describe('RequestList', () => {
  it('shows a loading state and then the requests', async () => {
    setup('', listOf([PENDING_REQUEST]))
    expect(screen.getByText('Loading requests')).toBeInTheDocument()

    const table = await screen.findByRole('table')
    expect(within(table).getByRole('link', { name: 'Workstations' })).toHaveAttribute(
      'href',
      '/requests/PR-1',
    )
    expect(screen.getByText('Results: 1')).toBeInTheDocument()
  })

  it('tells an empty account from filters without a match', async () => {
    setup('', listOf([]))
    expect(await screen.findByText('No requests yet')).toBeInTheDocument()
  })

  it('offers to clear filters that match nothing', async () => {
    const user = setup('status=approved&sort=total_asc', listOf([]))
    expect(await screen.findByText('No requests match these filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(window.location.search).toBe('?sort=total_asc')
  })

  it('offers a retry after a failed load', async () => {
    const user = setup(
      '',
      { request: listRequest, error: new Error('offline') },
      listOf([PENDING_REQUEST]),
    )
    await user.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('table')).toBeInTheDocument()
  })

  it('writes the filters and the sorting to the URL', async () => {
    const user = setup('page=3', listOf([PENDING_REQUEST]))
    await screen.findByRole('table')

    await user.selectOptions(screen.getByLabelText('Status'), 'approved')
    expect(window.location.search).toBe('?status=approved')

    await user.click(screen.getByRole('button', { name: 'Total' }))
    expect(window.location.search).toBe('?status=approved&sort=total_desc')
  })
})
