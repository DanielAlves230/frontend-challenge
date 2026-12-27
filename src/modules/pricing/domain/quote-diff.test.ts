import { describe, expect, it } from 'vitest'
import { quoteSchema } from '@/contracts/quotes'
import { diffQuote, isConfirmable } from './quote-diff'

const line = {
  lineId: 'line-001',
  nftId: 'nft-001',
  editionId: 'nft-001-standard',
  quantity: 2,
  unitPrice: '0.50',
  lineTotal: '1.00',
  available: 10,
}
const quote = (change: Record<string, unknown> = {}) =>
  quoteSchema.parse({
    id: 'quote-1',
    version: 1,
    lines: [line],
    subtotal: '1.00',
    discount: '0',
    networkFee: '0.01',
    total: '1.01',
    couponCode: null,
    issues: [],
    expiresAt: '2026-01-01T00:00:00.000Z',
    ...change,
  })
const withLine = (change: Partial<typeof line>) => quote({ lines: [{ ...line, ...change }] })

describe('diffQuote', () => {
  it('is empty when only the version or expiry differ', () => {
    const reissued = quote({ version: 3, expiresAt: '2026-01-02T00:00:00.000Z' })
    expect(diffQuote(quote(), reissued)).toEqual([])
  })

  it.each(['0.6', '0.4'])('reports a unit price that moved from 0.5 to %s', (unitPrice) => {
    expect(diffQuote(quote(), withLine({ unitPrice }))).toMatchObject([
      { kind: 'unit-price', reviewed: '0.5', current: unitPrice },
    ])
  })

  it('reports availability and network fee changes', () => {
    expect(diffQuote(quote(), withLine({ available: 0 }))).toMatchObject([
      { kind: 'availability', reviewed: 10, current: 0 },
    ])
    expect(diffQuote(quote(), quote({ networkFee: '0.02' }))).toEqual([
      { kind: 'network-fee', reviewed: '0.01', current: '0.02' },
    ])
  })

  it('reports an expired coupon and the discount it took away (criterion 4)', () => {
    const reviewed = quote({ couponCode: 'SAVE10', discount: '0.1', total: '0.91' })
    expect(diffQuote(reviewed, quote())).toEqual([
      { kind: 'coupon', reviewed: 'SAVE10', current: null },
      { kind: 'discount', reviewed: '0.1', current: '0' },
    ])
  })

  it('reports changed quantities and lines added or removed', () => {
    expect(diffQuote(quote(), withLine({ quantity: 3 }))).toMatchObject([
      { kind: 'quantity', reviewed: 2, current: 3 },
    ])
    expect(diffQuote(quote({ lines: [] }), quote())).toMatchObject([
      { kind: 'quantity', reviewed: 0, current: 2 },
    ])
    expect(diffQuote(quote(), quote({ lines: [] }))).toMatchObject([
      { kind: 'quantity', reviewed: 2, current: 0 },
    ])
  })
})

describe('isConfirmable', () => {
  it('requires every line to be available in the quoted quantity', () => {
    expect(isConfirmable(quote())).toBe(true)
    expect(isConfirmable(withLine({ available: 1 }))).toBe(false)
    expect(isConfirmable(withLine({ available: 0 }))).toBe(false)
    expect(isConfirmable(quote({ lines: [] }))).toBe(false)
  })
})
