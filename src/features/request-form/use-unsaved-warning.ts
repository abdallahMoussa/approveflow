'use client'

import { useEffect } from 'react'

/** Asks before the visitor leaves the page in any way that would lose their changes. */
export function useUnsavedWarning(isActive: boolean, message: string) {
  useEffect(() => {
    if (!isActive) return

    const stop = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }

    // Closing the tab or loading another site. The browser shows its own text.
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault()

    // Links inside the app do not unload the page.
    const onClick = (event: MouseEvent) => {
      const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey
      if (!(event.target instanceof Element) || opensElsewhere) return
      if (event.target.closest('a[href]:not([href^="#"])') && !window.confirm(message)) {
        stop(event)
      }
    }

    // The forms in the header and footer switch the role or the language.
    const onSubmit = (event: SubmitEvent) => {
      const isOwnForm =
        event.target instanceof Element && event.target.closest('main') !== null
      if (!isOwnForm && !window.confirm(message)) stop(event)
    }

    // The back button. Older browsers without the Navigation API do not ask.
    const onNavigate = (event: NavigateEvent) => {
      const isBackOrForward = event.navigationType === 'traverse'
      if (isBackOrForward && event.cancelable && !window.confirm(message)) {
        event.preventDefault()
      }
    }
    const navigation = 'navigation' in window ? window.navigation : null

    // The window sees events before React does, so stopping them here is enough.
    window.addEventListener('beforeunload', onUnload)
    window.addEventListener('click', onClick, true)
    window.addEventListener('submit', onSubmit, true)
    navigation?.addEventListener('navigate', onNavigate)
    return () => {
      window.removeEventListener('beforeunload', onUnload)
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('submit', onSubmit, true)
      navigation?.removeEventListener('navigate', onNavigate)
    }
  }, [isActive, message])
}
