import {
  draftSchema,
  findFieldErrors,
  submitSchema,
  type FieldError,
} from '@/domain/request-schema'
import type { RequestDetailsFragment, RequestInput } from '@/graphql/generated/graphql'

/** What the inputs hold. Numbers stay text here, so half-typed values are possible. */
export type FormValues = {
  title: string
  departmentId: string
  neededBy: string
  reason: string
  items: { name: string; quantity: string; unitPrice: string }[]
  supplier: string
  attachmentName: string | null
}

export const EMPTY_ITEM = { name: '', quantity: '1', unitPrice: '' }

export function emptyValues(departmentId: string): FormValues {
  return {
    title: '',
    departmentId,
    neededBy: '',
    reason: '',
    items: [EMPTY_ITEM],
    supplier: '',
    attachmentName: null,
  }
}

export function valuesFromRequest(request: RequestDetailsFragment): FormValues {
  // A draft stores 0 for a number that was not filled in yet.
  const items = request.items.map(({ name, quantity, unitPriceCents }) => ({
    name,
    quantity: quantity === 0 ? '' : String(quantity),
    unitPrice: unitPriceCents === 0 ? '' : (unitPriceCents / 100).toFixed(2),
  }))
  return {
    title: request.title,
    departmentId: request.department.id,
    neededBy: request.neededBy ?? '',
    reason: request.reason,
    items: items.length > 0 ? items : [EMPTY_ITEM],
    supplier: request.supplier,
    attachmentName: request.attachmentName,
  }
}

/** Accepts Arabic digits and thousands separators. Returns null for an empty field. */
function parseNumber(text: string, pattern: RegExp): number | null {
  const plain = text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/٫/g, '.')
    .replace(/[,٬]/g, '')
  if (plain === '') return null
  return pattern.test(plain) ? Number(plain) : NaN
}

export function parseQuantity(text: string): number | null {
  return parseNumber(text, /^\d+$/)
}

export function parsePriceCents(text: string): number | null {
  const dollars = parseNumber(text, /^\d+(\.\d{1,2})?$/)
  return dollars === null ? null : Math.round(dollars * 100)
}

/** Fields that are empty or not valid yet count as zero, so the total is always shown. */
export function readItems(values: FormValues) {
  return values.items.map(({ name, quantity, unitPrice }) => ({
    name: name.trim(),
    quantity: parseQuantity(quantity) || 0,
    unitPriceCents: parsePriceCents(unitPrice) || 0,
  }))
}

export function toInput(values: FormValues): RequestInput {
  return {
    title: values.title.trim(),
    departmentId: values.departmentId,
    neededBy: values.neededBy || null,
    reason: values.reason.trim(),
    // An untouched row at the end of a draft is not worth keeping.
    items: readItems(values).filter(
      (item) => item.name !== '' || item.unitPriceCents > 0,
    ),
    supplier: values.supplier.trim(),
    attachmentName: values.attachmentName,
  }
}

/** The same schema as on the server. Only the text of the inputs is converted first. */
export function findSubmitErrors(values: FormValues, today: string): FieldError[] {
  return findFieldErrors(submitSchema(today), {
    ...values,
    items: values.items.map((item) => ({
      name: item.name,
      quantity: parseQuantity(item.quantity) ?? undefined,
      unitPriceCents: parsePriceCents(item.unitPrice) ?? undefined,
    })),
  }).map(toFormPath)
}

/** A draft may have empty fields, but a filled field must be valid. */
export function findDraftErrors(values: FormValues): FieldError[] {
  return findFieldErrors(draftSchema, {
    ...values,
    items: values.items.map((item) => ({
      name: item.name,
      quantity: parseQuantity(item.quantity) ?? 0,
      unitPriceCents: parsePriceCents(item.unitPrice) ?? 0,
    })),
  }).map(toFormPath)
}

function toFormPath({ path, code }: FieldError): FieldError {
  return { path: path.replace('unitPriceCents', 'unitPrice'), code }
}
