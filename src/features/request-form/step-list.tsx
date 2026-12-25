'use client'

import { Check } from 'lucide-react'
import { STEPS, type Step } from './steps'
import { useI18n } from '@/i18n/provider'

export function StepList({ current }: { current: Step }) {
  const { steps } = useI18n().messages.requestForm
  const currentIndex = STEPS.indexOf(current)

  return (
    <ol className="hidden gap-6 text-sm sm:flex">
      {STEPS.map((step, index) => (
        <li
          key={step}
          aria-current={step === current ? 'step' : undefined}
          className="flex items-center gap-2 text-ink-muted aria-[current=step]:font-medium aria-[current=step]:text-accent"
        >
          <span className="flex size-6 items-center justify-center rounded-full border border-current text-xs">
            {index < currentIndex ? (
              <Check aria-hidden className="size-3.5" />
            ) : (
              index + 1
            )}
          </span>
          {steps[step]}
        </li>
      ))}
    </ol>
  )
}
