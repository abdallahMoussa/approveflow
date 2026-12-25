'use client'

import { useApolloClient } from '@apollo/client/react'
import { FormikProvider, setIn, useFormik, type FormikErrors } from 'formik'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { DetailsStep } from './details-step'
import {
  findDraftErrors,
  findSubmitErrors,
  toInput,
  type FormValues,
} from './form-values'
import { ItemsStep } from './items-step'
import { SaveRequestMutation } from './queries'
import { ReviewStep } from './review-step'
import { StepList } from './step-list'
import { stepOf, STEPS, type Step } from './steps'
import { SupplierStep } from './supplier-step'
import { useUnsavedWarning } from './use-unsaved-warning'
import { Button } from '@/components/ui/button'
import type { FieldError } from '@/domain/request-schema'
import { SubmitRequestMutation } from '@/features/requests/queries'
import { getErrorText } from '@/graphql/errors'
import type { FormOptionsQuery } from '@/graphql/generated/graphql'
import { fillMessage } from '@/i18n/format'
import { useI18n } from '@/i18n/provider'

/** Formik expects nested objects, while the schema reports a list of paths. */
function toFormikErrors(errors: FieldError[]): FormikErrors<FormValues> {
  return errors.reduce<FormikErrors<FormValues>>(
    (result, { path, code }) => setIn(result, path, code),
    {},
  )
}

function markTouched(errors: FieldError[]) {
  return errors.reduce<object>((result, { path }) => setIn(result, path, true), {})
}

export function RequestForm({
  requestId,
  isDraft,
  initialValues,
  departments,
}: {
  /** Null for a request that was never saved. */
  requestId: string | null
  isDraft: boolean
  initialValues: FormValues
  departments: FormOptionsQuery['departments']
}) {
  const { messages } = useI18n()
  const text = messages.requestForm
  const client = useApolloClient()
  const router = useRouter()
  const today = new Date().toISOString().slice(0, 10)

  const [step, setStep] = useState<Step>('details')
  const [isBusy, setIsBusy] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const savedId = useRef(requestId)
  const formRef = useRef<HTMLFormElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const failureRef = useRef<HTMLParagraphElement>(null)
  const pendingFocus = useRef<'heading' | 'error' | null>(null)

  const formik = useFormik<FormValues>({
    initialValues,
    validate: (values) => toFormikErrors(findSubmitErrors(values, today)),
    onSubmit: () => {},
  })
  const { values, setTouched, dirty } = formik
  const stepIndex = STEPS.indexOf(step)

  useUnsavedWarning(dirty && !isSaved, text.leaveWarning)

  // Runs after every render, because the target can appear a render after the request.
  useEffect(() => {
    if (pendingFocus.current === 'heading') {
      headingRef.current?.focus()
      pendingFocus.current = null
    }
    if (pendingFocus.current === 'error') {
      const field = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
      if (!field) return
      field.focus()
      pendingFocus.current = null
    }
  })

  useEffect(() => {
    if (failure) failureRef.current?.focus()
  }, [failure])

  function goTo(next: Step) {
    pendingFocus.current = 'heading'
    setFailure(null)
    setStep(next)
  }

  /** Shows the errors, opens the step of the first one and moves the focus there. */
  function showErrors(errors: FieldError[]) {
    const first = STEPS.find((name) => errors.some((error) => stepOf(error) === name))
    if (first) setStep(first)
    pendingFocus.current = 'error'
    void setTouched(markTouched(errors), true)
  }

  function next() {
    const errors = findSubmitErrors(values, today).filter(
      (error) => stepOf(error) === step,
    )
    const following = STEPS[stepIndex + 1]
    if (errors.length > 0) showErrors(errors)
    else if (following) goTo(following)
  }

  async function send(shouldSubmit: boolean) {
    const errors = shouldSubmit
      ? findSubmitErrors(values, today)
      : findDraftErrors(values)
    if (errors.length > 0) {
      showErrors(errors)
      return
    }

    setFailure(null)
    setIsBusy(true)
    try {
      const { data } = await client.mutate({
        mutation: SaveRequestMutation,
        variables: { id: savedId.current, input: toInput(values) },
      })
      const id = data?.saveRequest.id
      if (!id) throw new Error('The server returned no request')
      // If only the submit fails, the next try must not create a second request.
      savedId.current = id

      if (shouldSubmit) {
        await client.mutate({ mutation: SubmitRequestMutation, variables: { id } })
      }
      setIsSaved(true)
      router.push(`/requests/${id}`)
    } catch (error) {
      setFailure(getErrorText(error, messages))
      setIsBusy(false)
    }
  }

  return (
    <FormikProvider value={formik}>
      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (isBusy) return
          if (step === 'review') void send(true)
          else next()
        }}
        className="mt-6 max-w-3xl"
      >
        <StepList current={step} />

        <div className="mt-6 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <p className="text-sm text-ink-muted sm:sr-only">
            {fillMessage(text.stepLabel, { step: stepIndex + 1, count: STEPS.length })}
          </p>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mb-5 text-lg font-semibold outline-none"
          >
            {text.steps[step]}
          </h2>

          {step === 'details' && <DetailsStep departments={departments} today={today} />}
          {step === 'items' && <ItemsStep />}
          {step === 'supplier' && <SupplierStep />}
          {step === 'review' && <ReviewStep departments={departments} />}
        </div>

        {failure && (
          <p
            ref={failureRef}
            role="alert"
            tabIndex={-1}
            className="mt-4 rounded-md bg-danger-soft p-3 text-sm text-danger"
          >
            {failure}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          {/* First in the page, so the Enter key in a field uses this button. */}
          <Button type="submit" disabled={isBusy}>
            {step === 'review' ? text.submit : text.next}
          </Button>
          {stepIndex > 0 && (
            <Button
              variant="secondary"
              disabled={isBusy}
              onClick={() => goTo(STEPS[stepIndex - 1] ?? 'details')}
            >
              {text.back}
            </Button>
          )}
          <Button
            variant="secondary"
            disabled={isBusy}
            onClick={() => void send(false)}
            className="sm:ms-auto"
          >
            {isDraft ? text.saveDraft : text.saveChanges}
          </Button>
        </div>
      </form>
    </FormikProvider>
  )
}
