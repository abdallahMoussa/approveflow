import type { MockLink } from '@apollo/client/testing'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { NewRequest } from './new-request'
import { ApprovalPreviewQuery, FormOptionsQuery, SaveRequestMutation } from './queries'
import { PENDING_REQUEST } from '@/features/requests/test-request'
import { renderWithProviders } from '@/test-utils'

jest.mock('next/navigation', () => ({ useRouter: jest.fn() }))

const push = jest.fn()
beforeEach(() => {
  push.mockClear()
  jest
    .mocked(useRouter)
    .mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>)
})

const options: MockLink.MockedResponse = {
  request: { query: FormOptionsQuery },
  result: {
    data: {
      me: {
        __typename: 'User',
        id: 'maya',
        department: { __typename: 'Department', id: 'design' },
      },
      departments: [{ __typename: 'Department', id: 'design', name: 'Design' }],
    },
  },
}

const preview: MockLink.MockedResponse = {
  request: { query: ApprovalPreviewQuery, variables: { totalCents: 25_00 } },
  result: {
    data: {
      approvalPreview: [
        {
          __typename: 'ApprovalStep',
          stage: 'manager',
          reason: 'manager',
          approver: { __typename: 'User', id: 'tomas', name: 'Tomas Arden' },
        },
      ],
    },
  },
}

async function setup(...mocks: MockLink.MockedResponse[]) {
  // Like the real page: only forms outside <main> can lose the changes.
  renderWithProviders(
    <main>
      <NewRequest />
    </main>,
    { mocks: [options, ...mocks] },
  )
  await screen.findByRole('heading', { name: 'Details' })
  const user = userEvent.setup()
  return {
    user,
    next: () => user.click(screen.getByRole('button', { name: 'Next' })),
    back: () => user.click(screen.getByRole('button', { name: 'Back' })),
  }
}

/** Pastes the text, which is much faster than typing it letter by letter. */
async function fill(user: UserEvent, field: HTMLElement, text: string) {
  await user.click(field)
  await user.paste(text)
}

type Form = Awaited<ReturnType<typeof setup>>

async function fillDetails({ user, next }: Form) {
  await fill(user, screen.getByLabelText('Title'), 'Desk lamps')
  await user.type(screen.getByLabelText('Needed by'), '2999-01-01')
  await fill(user, screen.getByLabelText('Why do you need this?'), 'Too dark')
  await next()
}

async function fillItems({ user, next }: Form) {
  await fill(user, screen.getByLabelText('Item'), 'Lamp')
  await user.clear(screen.getByLabelText('Quantity'))
  await fill(user, screen.getByLabelText('Quantity'), '2')
  await fill(user, screen.getByLabelText('Unit price in USD'), '12.50')
  await next()
}

const step = (name: string) => screen.findByRole('heading', { name, level: 2 })

describe('details step', () => {
  it('shows every missing field and focuses the first', async () => {
    const { next } = await setup()
    await next()

    const title = screen.getByLabelText('Title')
    expect(title).toBeInvalid()
    expect(title).toHaveAccessibleDescription(/Fill in this field/)
    await waitFor(() => expect(title).toHaveFocus())
    expect(screen.getByLabelText('Needed by')).toBeInvalid()
    expect(screen.getByLabelText('Why do you need this?')).toBeInvalid()
    expect(screen.getByLabelText('Department')).toBeValid()
  })

  it('refuses a date in the past', async () => {
    const { user, next } = await setup()
    await user.type(screen.getByLabelText('Needed by'), '2020-01-01')
    await next()
    expect(screen.getByLabelText('Needed by')).toHaveAccessibleDescription(
      'Choose today or a later date.',
    )
  })
})

describe('items step', () => {
  it('checks the numbers and shows a live total', async () => {
    const form = await setup()
    await fillDetails(form)
    await step('Items')

    await fill(form.user, screen.getByLabelText('Item'), 'Lamp')
    await fill(form.user, screen.getByLabelText('Unit price in USD'), 'ten')
    await form.next()
    const price = screen.getByLabelText('Unit price in USD')
    expect(price).toHaveAccessibleDescription(/such as 12\.50/)
    await waitFor(() => expect(price).toHaveFocus())

    await form.user.clear(price)
    await fill(form.user, price, '12.50')
    await form.user.click(screen.getByRole('button', { name: 'Add item' }))
    const second = screen.getByRole('group', { name: 'Item 2' })
    expect(within(second).getByLabelText('Item')).toHaveFocus()
    await fill(form.user, within(second).getByLabelText('Unit price in USD'), '7')
    expect(screen.getByRole('status')).toHaveTextContent('$19.50')

    await form.user.click(screen.getByRole('button', { name: 'Remove item 2' }))
    expect(screen.getByRole('status')).toHaveTextContent('$12.50')
  })
})

describe('supplier step', () => {
  it('needs a supplier and checks the type and size of the file', async () => {
    const form = await setup()
    await fillDetails(form)
    await fillItems(form)
    await step('Supplier and attachment')

    await form.next()
    expect(screen.getByLabelText('Supplier')).toBeInvalid()

    const upload = screen.getByLabelText(/Quote or invoice/)
    const user = userEvent.setup({ applyAccept: false })
    await user.upload(
      upload,
      new File(['x'], 'run.exe', { type: 'application/x-msdownload' }),
    )
    expect(upload).toHaveAccessibleDescription(/Choose a PDF, PNG or JPG file/)

    const large = new File(['x'], 'quote.pdf', { type: 'application/pdf' })
    Object.defineProperty(large, 'size', { value: 6 * 1024 * 1024 })
    await user.upload(upload, large)
    expect(upload).toHaveAccessibleDescription(/5 MB or less/)

    await user.upload(upload, new File(['x'], 'quote.pdf', { type: 'application/pdf' }))
    expect(upload).toBeValid()
    expect(screen.getByText('quote.pdf')).toBeInTheDocument()
  })
})

describe('the whole form', () => {
  it('keeps the data when moving back and shows who approves', async () => {
    const form = await setup(preview)
    await fillDetails(form)
    await fillItems(form)
    await fill(form.user, await screen.findByLabelText('Supplier'), 'Fjord Supply')

    await form.back()
    expect(await screen.findByLabelText('Unit price in USD')).toHaveValue('12.50')
    await form.back()
    expect(await screen.findByLabelText('Title')).toHaveValue('Desk lamps')
    expect(await step('Details')).toHaveFocus()

    await form.next()
    await form.next()
    expect(await screen.findByLabelText('Supplier')).toHaveValue('Fjord Supply')
    await form.next()

    await step('Review and submit')
    expect(screen.getByText('Desk lamps')).toBeInTheDocument()
    expect(await screen.findByText('Tomas Arden')).toBeInTheDocument()
    expect(screen.getByText('Manager of the requester')).toBeInTheDocument()
  })

  it('saves an unfinished draft', async () => {
    const save: MockLink.MockedResponse = {
      request: {
        query: SaveRequestMutation,
        variables: {
          id: null,
          input: {
            title: 'Desk lamps',
            departmentId: 'design',
            neededBy: null,
            reason: '',
            items: [],
            supplier: '',
            attachmentName: null,
          },
        },
      },
      result: { data: { saveRequest: { ...PENDING_REQUEST, id: 'PR-9' } } },
    }
    const { user } = await setup(save)
    await fill(user, screen.getByLabelText('Title'), 'Desk lamps')
    await user.click(screen.getByRole('button', { name: 'Save draft' }))
    await waitFor(() => expect(push).toHaveBeenCalledWith('/requests/PR-9'))
  })

  it('warns before a link would lose changes', async () => {
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false)
    const { user } = await setup()
    const link = document.body.appendChild(document.createElement('a'))
    link.href = '/dashboard'
    const followed = jest.fn((event: Event) => event.preventDefault())
    link.addEventListener('click', followed)

    await user.click(link)
    expect(confirm).not.toHaveBeenCalled()
    expect(followed).toHaveBeenCalledTimes(1)

    await fill(user, screen.getByLabelText('Title'), 'x')
    await user.click(link)
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(followed).toHaveBeenCalledTimes(1)
    link.remove()
    confirm.mockRestore()
  })
})
