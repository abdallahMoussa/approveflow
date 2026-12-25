import { hasFilters, parseListParams, toQueryString } from './list-params'

const parse = (query: string) => parseListParams(new URLSearchParams(query))

describe('list params', () => {
  it('survives a trip through the URL', () => {
    const query =
      'search=desk+%26+chair&status=approved&department=design&from=2026-01-01&to=2026-02-01&sort=total_asc&page=3'
    expect(toQueryString(parse(query))).toBe(query)
  })

  it('keeps the URL empty for the default view', () => {
    expect(toQueryString(parse(''))).toBe('')
    expect(hasFilters(parse('sort=total_asc&page=2'))).toBe(false)
  })

  it('ignores values it does not know', () => {
    const params = parse('status=lost&from=yesterday&sort=colour_up&page=-4')
    expect(params).toEqual(parse(''))
  })
})
