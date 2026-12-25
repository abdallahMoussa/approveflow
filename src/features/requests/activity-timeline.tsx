'use client'

import type { RequestDetailsFragment } from '@/graphql/generated/graphql'
import { useI18n } from '@/i18n/provider'

export function ActivityTimeline({
  activity,
}: {
  activity: RequestDetailsFragment['activity']
}) {
  const { messages, format } = useI18n()

  return (
    <ol className="mt-4 space-y-5 border-s border-line ps-5">
      {activity.map((event) => (
        <li key={event.id} className="relative text-sm">
          <span
            aria-hidden
            className="absolute -start-[1.5625rem] top-1.5 size-2.5 rounded-full border-2 border-surface bg-line-strong"
          />
          <p className="font-medium">
            {messages.requestDetails.activityTypes[event.type]}
          </p>
          <p className="text-ink-muted">
            {event.actor.name} ·{' '}
            <time dateTime={event.at}>{format.dayAndTime(event.at)}</time>
          </p>
          {event.note && (
            <p
              dir="auto"
              className="mt-2 rounded-md bg-canvas p-3 break-words whitespace-pre-line"
            >
              {event.note}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}
