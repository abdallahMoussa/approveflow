/**
 * Grey blocks with one text for screen readers. As tall as the screen, so the footer
 * does not jump when the content arrives.
 */
export function Skeleton({ label, rows }: { label: string; rows: number }) {
  return (
    <div
      role="status"
      className="min-h-dvh space-y-3 rounded-lg border border-line bg-surface p-5"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="h-8 rounded bg-line motion-safe:animate-pulse"
          style={{ width: `${100 - (index % 3) * 15}%` }}
        />
      ))}
    </div>
  )
}
