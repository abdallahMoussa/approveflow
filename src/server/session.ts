import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getSecret } from './secret'
import { DEMO_USERS, findUser } from './seed/directory'
import { readSignedValue, signValue } from './signed-value'
import type { Role } from '@/domain/roles'
import type { User } from '@/domain/types'

const SESSION_COOKIE = 'approveflow_session'
const THIRTY_DAYS = 60 * 60 * 24 * 30

/**
 * The cookie holds the user id only. The role is always looked up on the server,
 * so it can never disagree with the user data.
 */
export async function getCurrentUser(): Promise<User | null> {
  const cookie = (await cookies()).get(SESSION_COOKIE)
  if (!cookie) return null

  const userId = readSignedValue(cookie.value, getSecret())
  return userId === null ? null : findUser(userId)
}

export async function requireCurrentUser(): Promise<User> {
  return (await getCurrentUser()) ?? redirect('/sign-in')
}

export async function startSession(role: Role): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, signValue(DEMO_USERS[role].id, getSecret()), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: THIRTY_DAYS,
    path: '/',
  })
}

export async function endSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}
