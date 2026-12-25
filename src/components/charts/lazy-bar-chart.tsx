'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type ComponentProps } from 'react'

const BarChart = dynamic(() => import('./bar-chart'), { ssr: false })

/** The chart library is large, so it loads only when the chart comes into view. */
export function LazyBarChart(props: ComponentProps<typeof BarChart>) {
  const spaceRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!spaceRef.current) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) setIsVisible(true)
    })
    observer.observe(spaceRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={spaceRef} className="h-64">
      {isVisible && <BarChart {...props} />}
    </div>
  )
}
