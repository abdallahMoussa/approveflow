'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useI18n } from '@/i18n/provider'

const LINKS = [
  { href: '/dashboard', label: 'dashboard' },
  { href: '/requests', label: 'requests' },
] as const

export function MainNav() {
  const pathname = usePathname()
  const { nav } = useI18n().messages

  return (
    <nav aria-label={nav.label} className="order-last w-full sm:order-none sm:w-auto">
      <ul className="flex gap-1">
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
              className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-ink-muted hover:text-ink aria-[current=page]:text-accent sm:px-3"
            >
              {nav[label]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
