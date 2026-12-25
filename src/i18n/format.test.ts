import { createFormatters, fillMessage } from './format'

describe('formatters', () => {
  it('writes amounts the same way in both languages', () => {
    expect(createFormatters('en').money(5_000_01)).toBe('$5,000.01')
    expect(createFormatters('ar').money(5_000_01)).toBe('\u2066$5,000.01\u2069')
  })

  it('keeps a calendar date on its own day', () => {
    expect(createFormatters('en').calendarDate('2026-01-31')).toBe('Jan 31, 2026')
  })

  it('fills placeholders and leaves unknown ones visible', () => {
    expect(fillMessage('{page} of {count}', { page: 2 })).toBe('2 of {count}')
  })
})
