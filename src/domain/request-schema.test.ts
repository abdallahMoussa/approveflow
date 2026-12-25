import { draftSchema, findFieldErrors, LIMITS, submitSchema } from './request-schema'

const TODAY = '2026-01-15'
const valid = {
  title: 'Monitors',
  departmentId: 'design',
  neededBy: '2026-01-15',
  reason: 'For the new desks',
  items: [{ name: 'Monitor', quantity: 2, unitPriceCents: 300_00 }],
  supplier: 'Fjord Supply',
  attachmentName: 'quote.PDF',
}

const submitErrors = (changes: object) =>
  findFieldErrors(submitSchema(TODAY), { ...valid, ...changes })

describe('submitSchema', () => {
  it('accepts a complete request that is needed today', () => {
    expect(submitErrors({})).toEqual([])
    expect(submitErrors({ attachmentName: null })).toEqual([])
  })

  it('reports every missing field at once', () => {
    const errors = submitErrors({
      title: ' ',
      reason: '',
      supplier: '',
      items: [],
      neededBy: null,
    })
    expect(errors.map(({ path }) => path).sort()).toEqual([
      'items',
      'neededBy',
      'reason',
      'supplier',
      'title',
    ])
    expect(errors).toHaveLength(5)
    expect(new Set(errors.map(({ code }) => code))).toEqual(new Set(['REQUIRED']))
  })

  it.each([
    [{ neededBy: '2026-01-14' }, 'neededBy', 'DATE_IN_PAST'],
    [{ neededBy: '2026-02-31' }, 'neededBy', 'INVALID'],
    [{ title: 'x'.repeat(LIMITS.title + 1) }, 'title', 'TOO_LONG'],
    [{ attachmentName: 'virus.exe' }, 'attachmentName', 'FILE_TYPE'],
    [
      { items: [{ name: 'A', quantity: 0, unitPriceCents: 1 }] },
      'items[0].quantity',
      'INVALID',
    ],
    [
      { items: [{ name: 'A', quantity: 1.5, unitPriceCents: 1 }] },
      'items[0].quantity',
      'INVALID',
    ],
    [
      { items: [{ name: 'A', quantity: 1, unitPriceCents: NaN }] },
      'items[0].unitPriceCents',
      'INVALID',
    ],
    [{ items: Array(21).fill(valid.items[0]) }, 'items', 'TOO_MANY_ITEMS'],
    [
      { items: [{ name: 'A', quantity: 10_000, unitPriceCents: 1_000_000_00 }] },
      'items',
      'TOTAL_TOO_HIGH',
    ],
  ])('refuses %j', (changes, path, code) => {
    expect(submitErrors(changes)).toEqual([{ path, code }])
  })
})

describe('draftSchema', () => {
  it('accepts an unfinished request with a title', () => {
    const draft = {
      ...valid,
      reason: '',
      supplier: '',
      neededBy: null,
      attachmentName: null,
      items: [{ name: '', quantity: 1, unitPriceCents: 0 }],
    }
    expect(findFieldErrors(draftSchema, draft)).toEqual([])
    expect(findFieldErrors(draftSchema, { ...draft, title: '' })).toEqual([
      { path: 'title', code: 'REQUIRED' },
    ])
  })
})
