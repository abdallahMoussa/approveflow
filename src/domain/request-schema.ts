import { array, number, object, string, ValidationError, type Schema } from 'yup'
import { requestTotalCents } from './totals'

/** Stable codes instead of sentences, so the interface can translate them. */
export type FieldErrorCode =
  | 'REQUIRED'
  | 'TOO_LONG'
  | 'INVALID'
  | 'DATE_IN_PAST'
  | 'FILE_TYPE'
  | 'TOO_MANY_ITEMS'
  | 'TOTAL_TOO_HIGH'

export type FieldError = { path: string; code: string }

export const LIMITS = {
  title: 100,
  reason: 500,
  supplier: 80,
  itemName: 80,
  attachmentName: 120,
  items: 20,
  quantity: 10_000,
  unitPriceCents: 1_000_000_00,
  /** Keeps every amount inside the 32-bit integers of GraphQL. */
  totalCents: 10_000_000_00,
}

const code = (value: FieldErrorCode) => value

const text = (max: number) => string().trim().max(max, code('TOO_LONG'))
const requiredText = (max: number) => text(max).required(code('REQUIRED'))

const amount = (min: number, max: number) =>
  number()
    .typeError(code('INVALID'))
    .required(code('REQUIRED'))
    .integer(code('INVALID'))
    .min(min, code('INVALID'))
    .max(max, code('INVALID'))

function isCalendarDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

const neededBy = string()
  .nullable()
  .test('date', code('INVALID'), (value) => !value || isCalendarDate(value))

const itemList = <T extends Schema>(item: T) =>
  array(item)
    .required()
    .max(LIMITS.items, code('TOO_MANY_ITEMS'))
    .test('total', code('TOTAL_TOO_HIGH'), (items) => {
      const total = requestTotalCents(items as Parameters<typeof requestTotalCents>[0])
      // The total of an unreadable number is NaN. That item already has its own error.
      return !(total > LIMITS.totalCents)
    })

/** A draft may be incomplete, but it needs a title so it can be found in the list. */
export const draftSchema = object({
  title: requiredText(LIMITS.title),
  departmentId: string().required(code('REQUIRED')),
  neededBy,
  reason: text(LIMITS.reason),
  items: itemList(
    object({
      name: text(LIMITS.itemName),
      quantity: amount(0, LIMITS.quantity),
      unitPriceCents: amount(0, LIMITS.unitPriceCents),
    }),
  ),
  supplier: text(LIMITS.supplier),
  attachmentName: string()
    .nullable()
    .max(LIMITS.attachmentName, code('TOO_LONG'))
    .matches(/\.(pdf|png|jpe?g)$/i, { message: code('FILE_TYPE') }),
})

/** Everything the approvers need. `today` is the YYYY-MM-DD date to compare with. */
export function submitSchema(today: string) {
  return draftSchema.shape({
    neededBy: neededBy
      .required(code('REQUIRED'))
      .test('future', code('DATE_IN_PAST'), (value) => !value || value >= today),
    reason: requiredText(LIMITS.reason),
    items: itemList(
      object({
        name: requiredText(LIMITS.itemName),
        quantity: amount(1, LIMITS.quantity),
        unitPriceCents: amount(1, LIMITS.unitPriceCents),
      }),
    ).min(1, code('REQUIRED')),
    supplier: requiredText(LIMITS.supplier),
  })
}

/** Every problem at once, or an empty list when the value is valid. */
export function findFieldErrors(schema: Schema, value: unknown): FieldError[] {
  try {
    schema.validateSync(value, { abortEarly: false })
    return []
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error
    return error.inner.map((issue) => ({ path: issue.path ?? '', code: issue.message }))
  }
}
