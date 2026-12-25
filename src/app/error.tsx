'use client'

import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/provider'

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  const { error } = useI18n().messages

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-start justify-center px-4 py-16">
      <h1 className="text-2xl font-semibold">{error.heading}</h1>
      <p className="mt-2 text-ink-muted">{error.body}</p>
      <Button className="mt-6" onClick={retry}>
        {error.retry}
      </Button>
    </main>
  )
}
