import type { Locale } from './locales'

// Arabic text with the digits 0-9, which are easier to compare with invoices.
const LANGUAGE_TAGS: Record<Locale, string> = { en: 'en-US', ar: 'ar-EG-u-nu-latn' }

export type Formatters = {
  number(value: number): string
  money(cents: number): string
  /** Short, for the axis of a chart: $12K. */
  compactMoney(cents: number): string
  /** A month, YYYY-MM. */
  month(month: string): string
  shortMonth(month: string): string
  duration(hours: number): string
  /** A calendar date, YYYY-MM-DD. It is the same day in every time zone. */
  calendarDate(date: string): string
  /** The day of an exact time, in the time zone of the visitor. */
  day(time: string): string
  dayAndTime(time: string): string
}

export function createFormatters(locale: Locale): Formatters {
  const tag = LANGUAGE_TAGS[locale]
  const number = new Intl.NumberFormat(tag)
  // Browsers write "US$" in Arabic, and right-to-left text then moves the "$" away from
  // it. Amounts look the same in both languages instead: $1,235.00.
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
  const compactMoney = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  })
  const month = new Intl.DateTimeFormat(tag, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const shortMonth = new Intl.DateTimeFormat(tag, { month: 'short', timeZone: 'UTC' })
  const inUnit = (unit: 'hour' | 'day') =>
    new Intl.NumberFormat(tag, {
      style: 'unit',
      unit,
      unitDisplay: 'long',
      maximumFractionDigits: 1,
    })
  const hours = inUnit('hour')
  const days = inUnit('day')
  const calendarDate = new Intl.DateTimeFormat(tag, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
  const day = new Intl.DateTimeFormat(tag, { dateStyle: 'medium' })
  const dayAndTime = new Intl.DateTimeFormat(tag, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return {
    number: (value) => number.format(value),
    money: (cents) => {
      const amount = money.format(cents / 100)
      return locale === 'ar' ? keepLeftToRight(amount) : amount
    },
    compactMoney: (cents) => compactMoney.format(cents / 100),
    month: (value) => month.format(new Date(`${value}-01T00:00:00Z`)),
    shortMonth: (value) => shortMonth.format(new Date(`${value}-01T00:00:00Z`)),
    duration: (value) => (value < 48 ? hours.format(value) : days.format(value / 24)),
    calendarDate: (date) => calendarDate.format(new Date(`${date}T00:00:00Z`)),
    day: (time) => day.format(new Date(time)),
    dayAndTime: (time) => dayAndTime.format(new Date(time)),
  }
}

/** Invisible Unicode marks that stop the surrounding text from reordering the amount. */
function keepLeftToRight(text: string): string {
  return `\u2066${text}\u2069`
}

/** Fills the {placeholders} of a message. */
export function fillMessage(
  message: string,
  values: Record<string, string | number>,
): string {
  return message.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    String(values[name] ?? placeholder),
  )
}
