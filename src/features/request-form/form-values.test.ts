import {
  emptyValues,
  findDraftErrors,
  findSubmitErrors,
  parsePriceCents,
  parseQuantity,
  toInput,
  valuesFromRequest,
} from './form-values'
import { PENDING_REQUEST } from '@/features/requests/test-request'

describe('reading numbers', () => {
  it.each([
    ['12.50', 1250],
    ['1,250', 125_000],
    ['0.29', 29],
    ['١٢٫٥', 1250],
    ['', null],
    ['12.505', NaN],
    ['-5', NaN],
    ['ten', NaN],
  ])('reads the price "%s" as %p cents', (text, cents) => {
    expect(parsePriceCents(text)).toBe(cents)
  })

  it('reads only whole quantities', () => {
    expect(parseQuantity(' 3 ')).toBe(3)
    expect(parseQuantity('1.5')).toBeNaN()
  })
})

describe('form values', () => {
  it('keeps a request the same when it is opened and saved', () => {
    const { title, reason, neededBy, supplier, attachmentName } = PENDING_REQUEST
    expect(toInput(valuesFromRequest(PENDING_REQUEST))).toEqual({
      title,
      reason,
      neededBy,
      supplier,
      attachmentName,
      departmentId: 'design',
      items: [{ name: 'Workstation', quantity: 2, unitPriceCents: 3_590_00 }],
    })
  })

  it('allows an unfinished draft, but not a wrong number', () => {
    const values = { ...emptyValues('design'), title: 'Desk' }
    expect(findDraftErrors(values)).toEqual([])
    expect(toInput(values).items).toEqual([])

    const wrong = { ...values, items: [{ name: 'Desk', quantity: '1', unitPrice: 'x' }] }
    expect(findDraftErrors(wrong)).toEqual([
      { path: 'items[0].unitPrice', code: 'INVALID' },
    ])
  })

  it('asks for the empty fields before submitting', () => {
    const paths = findSubmitErrors(emptyValues('design'), '2026-01-01').map(
      ({ path }) => path,
    )
    expect(paths.sort()).toEqual([
      'items[0].name',
      'items[0].unitPrice',
      'neededBy',
      'reason',
      'supplier',
      'title',
    ])
  })
})
