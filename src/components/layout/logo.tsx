import { CircleCheckBig } from 'lucide-react'

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-base font-semibold">
      <CircleCheckBig aria-hidden className="size-5 text-accent" />
      ApproveFlow
    </span>
  )
}
