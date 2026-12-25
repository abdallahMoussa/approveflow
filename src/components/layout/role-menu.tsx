'use client'

import { Check, ChevronDown, LogOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ResetDemoData } from './reset-demo-data'
import { ROLES, type Role } from '@/domain/roles'
import { useI18n } from '@/i18n/provider'
import { switchRole, signOut } from '@/server/session-actions'

const ITEM_STYLES =
  'flex min-h-11 w-full items-center justify-between gap-2 rounded px-3 text-start text-sm'

export function RoleMenu({ name, role }: { name: string; role: Role }) {
  const { roles, roleMenu } = useI18n().messages
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return

    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [isOpen])

  // Focus goes back to the button, otherwise it would be lost with the closed panel.
  function closeAndRestoreFocus() {
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) closeAndRestoreFocus()
      }}
      onBlur={(event) => {
        // Tabbing past the last item closes the panel.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false)
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="role-menu"
        onClick={() => setIsOpen((open) => !open)}
        className="flex min-h-11 items-center gap-2 rounded-md px-2 text-start text-sm hover:bg-canvas sm:px-3"
      >
        <span>
          <span className="hidden font-medium sm:block">{name}</span>
          <span className="block text-ink-muted">{roles[role]}</span>
        </span>
        <ChevronDown aria-hidden className="size-4 text-ink-muted" />
        <span className="sr-only">{roleMenu.switchRole}</span>
      </button>

      <div
        id="role-menu"
        hidden={!isOpen}
        className="absolute end-0 mt-2 w-60 rounded-md border border-line bg-surface p-1 shadow-lg"
      >
        <p id="role-menu-label" className="px-3 py-2 text-sm text-ink-muted">
          {roleMenu.viewAs}
        </p>
        <form action={switchRole} onSubmit={closeAndRestoreFocus}>
          <ul aria-labelledby="role-menu-label">
            {ROLES.map((option) => (
              <li key={option}>
                <button
                  type="submit"
                  name="role"
                  value={option}
                  aria-current={option === role ? 'true' : undefined}
                  className={`${ITEM_STYLES} hover:bg-canvas aria-[current=true]:font-medium aria-[current=true]:text-accent`}
                >
                  {roles[option]}
                  {option === role && <Check aria-hidden className="size-4" />}
                </button>
              </li>
            ))}
          </ul>
        </form>
        <div className="mt-1 border-t border-line pt-1">
          <ResetDemoData className={`${ITEM_STYLES} hover:bg-canvas`} />
        </div>
        <form action={signOut}>
          <button type="submit" className={`${ITEM_STYLES} hover:bg-canvas`}>
            {roleMenu.signOut}
            <LogOut aria-hidden className="size-4 text-ink-muted" />
          </button>
        </form>
      </div>
    </div>
  )
}
