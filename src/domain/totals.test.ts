import { lineTotalCents, requestTotalCents } from './totals'

describe('totals', () => {
  it('multiplies the quantity by the unit price', () => {
    expect(lineTotalCents({ quantity: 3, unitPriceCents: 1999 })).toBe(5997)
  })

  it('adds every line without rounding errors', () => {
    // 0.10 + 0.20 is not 0.30 with decimals. In cents it is exact.
    const items = [
      { quantity: 1, unitPriceCents: 10 },
      { quantity: 1, unitPriceCents: 20 },
    ]
    expect(requestTotalCents(items)).toBe(30)
  })

  it('is zero without items', () => {
    expect(requestTotalCents([])).toBe(0)
  })
})
