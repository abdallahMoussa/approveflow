'use server'

import { redirect } from 'next/navigation'
import { endSession, startSession } from './session'
import { isRole, type Role } from '@/domain/roles'

// Form data comes from the browser, so it is checked even though our forms are fixed.
function readRole(formData: FormData): Role {
  const role = formData.get('role')
  if (!isRole(role)) throw new Error('Unknown role')
  return role
}

export async function signInAs(formData: FormData): Promise<void> {
  await startSession(readRole(formData))
  redirect('/dashboard')
}

/**
 * Stays on the current page: setting a cookie makes Next.js render it again for the
 * new user. A redirect would also rebuild the header and lose the keyboard focus.
 */
export async function switchRole(formData: FormData): Promise<void> {
  await startSession(readRole(formData))
}

export async function signOut(): Promise<void> {
  await endSession()
  redirect('/sign-in')
}
