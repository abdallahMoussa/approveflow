'use client'

import { ApolloProvider } from '@apollo/client/react'
import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { createClient } from './client'

/**
 * Gives the pages an Apollo Client with a cache for one viewer: a person in a language.
 * When the visitor switches role or language, the answers of the previous viewer must
 * not be shown, so a new client replaces the old one.
 */
export function DataProvider({
  viewerKey,
  children,
}: {
  viewerKey: string
  children: ReactNode
}) {
  const router = useRouter()
  const newClient = () => createClient(() => router.push('/sign-in'))
  const [current, setCurrent] = useState(() => ({ viewerKey, client: newClient() }))
  if (current.viewerKey !== viewerKey) {
    setCurrent({ viewerKey, client: newClient() })
  }

  return <ApolloProvider client={current.client}>{children}</ApolloProvider>
}
