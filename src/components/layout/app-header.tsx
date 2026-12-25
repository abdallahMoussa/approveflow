import Link from 'next/link'
import { Logo } from './logo'
import { MainNav } from './main-nav'
import { RoleMenu } from './role-menu'
import type { Role } from '@/domain/roles'

export function AppHeader({ name, role }: { name: string; role: Role }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center gap-x-6 px-4 sm:px-6">
        <Link href="/dashboard" className="flex min-h-11 items-center rounded-sm">
          <Logo />
        </Link>
        <MainNav role={role} />
        <div className="ms-auto">
          <RoleMenu name={name} role={role} />
        </div>
      </div>
    </header>
  )
}
