import type { FormValues } from './form-values'
import type { FieldError } from '@/domain/request-schema'

export const STEPS = ['details', 'items', 'supplier', 'review'] as const

export type Step = (typeof STEPS)[number]

const STEP_OF_FIELD: Record<keyof FormValues, Step> = {
  title: 'details',
  departmentId: 'details',
  neededBy: 'details',
  reason: 'details',
  items: 'items',
  supplier: 'supplier',
  attachmentName: 'supplier',
}

/** Paths look like "title" or "items[0].name". The first part is the field. */
export function stepOf({ path }: FieldError): Step {
  const field = path.split(/[.[]/)[0]
  return STEP_OF_FIELD[field as keyof FormValues]
}
