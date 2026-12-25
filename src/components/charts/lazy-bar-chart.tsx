'use client'

import dynamic from 'next/dynamic'

/** The chart library is large, so it loads after the page. The space is kept free. */
export const LazyBarChart = dynamic(() => import('./bar-chart'), {
  ssr: false,
  loading: () => <div className="h-64" />,
})
