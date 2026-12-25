'use client'

import { useSearchParams } from 'next/navigation'
import { parseListParams, toQueryString, type ListParams } from './list-params'

export function useListParams(): ListParams {
  return parseListParams(useSearchParams())
}

/**
 * The native history API changes the URL without asking the server for the page again.
 * Typing replaces the entry, so the back button does not go through every letter.
 */
export function updateListParams(
  changes: Partial<ListParams>,
  history: 'push' | 'replace' = 'push',
) {
  // Read the URL now, because a delayed search must not undo a newer filter.
  const latest = parseListParams(new URLSearchParams(window.location.search))
  // Any other change makes a different list, which starts at its first page.
  const query = toQueryString({ ...latest, page: 1, ...changes })
  const url = query ? `?${query}` : window.location.pathname
  if (history === 'push') window.history.pushState(null, '', url)
  else window.history.replaceState(null, '', url)
}
