'use client'

import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useI18n } from '@/i18n/provider'

export type ChartPoint = {
  /** Short text for the axis. */
  label: string
  /** Full text for the tooltip. */
  name: string
  cents: number
}

const TICK = { fill: 'var(--ink-muted)', fontSize: 12 }

/**
 * One series of amounts. Only a picture: it is hidden from screen readers, and the page
 * always offers the same numbers in a table next to it.
 */
export default function BarChart({
  points,
  direction,
}: {
  points: ChartPoint[]
  direction: 'columns' | 'rows'
}) {
  const { locale, format } = useI18n()
  const isRtl = locale === 'ar'
  const isColumns = direction === 'columns'
  const money = (value: unknown) => format.compactMoney(Number(value))

  return (
    <div aria-hidden dir="ltr" className="h-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          accessibilityLayer={false}
          data={points}
          layout={isColumns ? 'horizontal' : 'vertical'}
          margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
        >
          <CartesianGrid
            stroke="var(--line)"
            vertical={!isColumns}
            horizontal={isColumns}
          />
          {isColumns ? (
            <>
              <XAxis
                dataKey="label"
                reversed={isRtl}
                tick={TICK}
                tickLine={false}
                axisLine={{ stroke: 'var(--line)' }}
              />
              <YAxis
                orientation={isRtl ? 'right' : 'left'}
                tick={TICK}
                tickFormatter={money}
                tickLine={false}
                axisLine={false}
                width={52}
              />
            </>
          ) : (
            <>
              <XAxis
                type="number"
                reversed={isRtl}
                tick={TICK}
                tickFormatter={money}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                orientation={isRtl ? 'right' : 'left'}
                tick={TICK}
                tickLine={false}
                axisLine={{ stroke: 'var(--line)' }}
                width={88}
              />
            </>
          )}
          <Tooltip
            cursor={{ fill: 'var(--line)', opacity: 0.4 }}
            isAnimationActive={false}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as ChartPoint | undefined
              if (!active || !point) return null
              return (
                <div
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className="rounded-md border border-line bg-surface px-3 py-2 text-sm shadow-lg"
                >
                  <p className="font-semibold tabular-nums">
                    {format.money(point.cents)}
                  </p>
                  <p className="text-ink-muted">{point.name}</p>
                </div>
              )
            }}
          />
          <Bar
            dataKey="cents"
            fill="var(--chart)"
            maxBarSize={24}
            radius={isColumns ? [4, 4, 0, 0] : [0, 4, 4, 0]}
            isAnimationActive={false}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}
