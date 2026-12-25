import type { ComponentProps } from 'react'

type ButtonVariant = 'primary' | 'secondary'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-canvas',
}

/** Exported so that links can look like buttons without being buttons. */
export function buttonStyles(variant: ButtonVariant): string {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-60 ${VARIANTS[variant]}`
}

type ButtonProps = ComponentProps<'button'> & { variant?: ButtonVariant }

export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={`${buttonStyles(variant)} ${className}`} {...props} />
  )
}
