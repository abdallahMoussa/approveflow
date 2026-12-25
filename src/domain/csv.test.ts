import { toCsv } from './csv'

describe('toCsv', () => {
  it('writes one line for each row', () => {
    expect(
      toCsv([
        ['Number', 'Total'],
        ['PR-1', '12.50'],
      ]),
    ).toBe('Number,Total\r\nPR-1,12.50\r\n')
  })

  it('quotes commas, quotes and line breaks', () => {
    expect(toCsv([['a,b', 'say "hi"', 'two\nlines']])).toBe(
      '"a,b","say ""hi""","two\nlines"\r\n',
    )
  })

  it.each(['=1+1', '+1', '-1', '@SUM(A1)'])(
    'does not let %s run as a formula',
    (cell) => {
      expect(toCsv([[cell]])).toBe(`'${cell}\r\n`)
    },
  )
})
