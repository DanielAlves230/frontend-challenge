import { describe, expect, it } from 'vitest'
import { EthAmount } from '@/shared/kernel'
import type { MockState } from '../../db/state'
import { buildInitialState } from '../../fixtures'
import { getScenario } from '../../scenarios/scenarios'
import { updateEditions } from '../catalog/service'
import { issueQuote } from '../pricing/service'
import { createOrder } from './service'

const USER = 'user-001'
const NOW = Date.UTC(2026, 0, 1, 12)
const MINUTE = 60_000

const setup = () => buildInitialState(getScenario('checkout'))
const review = (state: MockState, now = NOW) => issueQuote(state, USER, now)
const confirm = (state: MockState, quote: { id: string; version: number }, now = NOW) =>
  createOrder(
    state,
    {
      userId: USER,
      idempotencyKey: 'attempt-1',
      quoteId: quote.id,
      quoteVersion: quote.version,
    },
    now,
  )

const setPrice = (state: MockState, price: string) =>
  updateEditions(state, 'nft-001', [{ id: 'nft-001-standard', price: EthAmount.parse(price) }])
const setAvailable = (state: MockState, available: number) =>
  updateEditions(state, 'nft-001', [{ id: 'nft-001-standard', available }])
const setNetworkFee = (state: MockState, fee: string) => {
  state.networkFee = fee
}

describe('issueQuote', () => {
  it('prices the cart: 2 × 0.50 + 0.01 network fee', () => {
    expect(review(setup())).toMatchObject({
      version: 1,
      subtotal: '1',
      discount: '0',
      networkFee: '0.01',
      total: '1.01',
      issues: [],
    })
  })

  it('keeps the version while the terms hold and bumps it when they change', () => {
    const state = setup()
    review(state)
    expect(review(state, NOW + MINUTE).version).toBe(1)
    setPrice(state, '0.6')
    expect(review(state)).toMatchObject({ version: 2, total: '1.21' })
  })
})

describe('createOrder', () => {
  it('creates a pending order with exactly the confirmed quote', () => {
    const state = setup()
    const quote = review(state)
    expect(confirm(state, quote)).toMatchObject({ status: 'created', order: { status: 'pending' } })
    expect(state.orders).toHaveLength(1)
    expect(state.orders[0]!.quote).toEqual(quote)
  })

  it.each<[string, (state: MockState) => unknown]>([
    ['price rises', (state) => setPrice(state, '0.6')],
    ['price drops', (state) => setPrice(state, '0.4')],
    ['availability changes', (state) => setAvailable(state, 9)],
    ['edition sells out', (state) => setAvailable(state, 0)],
    ['network fee changes', (state) => setNetworkFee(state, '0.02')],
  ])('refuses the reviewed quote and keeps the cart when the %s', (_, change) => {
    const state = setup()
    const cartBefore = structuredClone(state.carts[USER])
    const quote = review(state)
    change(state)
    expect(confirm(state, quote)).toMatchObject({ status: 'refused', code: 'QUOTE_STALE' })
    expect(state.orders).toEqual([])
    expect(state.carts[USER]).toEqual(cartBefore)
  })

  it('refuses the reviewed version after a newer one was issued, and accepts the newer', () => {
    const state = setup()
    const reviewed = review(state)
    setPrice(state, '0.6')
    const next = review(state)
    expect(confirm(state, reviewed)).toMatchObject({ code: 'QUOTE_STALE' })
    expect(confirm(state, next)).toMatchObject({ status: 'created' })
  })

  it('refuses a current quote without enough units available', () => {
    const state = setup()
    setAvailable(state, 1)
    expect(confirm(state, review(state))).toMatchObject({ code: 'AVAILABILITY_CONFLICT' })
    expect(state.orders).toEqual([])
  })

  it('recovers the same order for the same attempt and rejects a reused key', () => {
    const state = setup()
    const quote = review(state)
    confirm(state, quote)
    expect(confirm(state, quote)).toMatchObject({ status: 'existing' })
    expect(confirm(state, { ...quote, version: 2 })).toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' })
    expect(state.orders).toHaveLength(1)
  })
})

describe('coupon that expires after the review (criterion 4)', () => {
  const setupWithCoupon = () => {
    const state = setup()
    state.coupons.SAVE10 = {
      code: 'SAVE10',
      discountBasisPoints: 1_000,
      expiresAt: new Date(NOW + MINUTE).toISOString(),
    }
    state.carts[USER]!.couponCode = 'SAVE10'
    return state
  }

  it('accepts the quote while the coupon is valid', () => {
    const state = setupWithCoupon()
    const quote = review(state)
    expect(quote).toMatchObject({ couponCode: 'SAVE10', discount: '0.1', total: '0.91' })
    expect(confirm(state, quote)).toMatchObject({ status: 'created' })
  })

  it('refuses the quote as stale once the coupon expired, and requires a new one', () => {
    const state = setupWithCoupon()
    const cartBefore = structuredClone(state.carts[USER])
    const quote = review(state)
    const later = NOW + MINUTE

    expect(confirm(state, quote, later)).toMatchObject({ status: 'refused', code: 'QUOTE_STALE' })
    expect(state.orders).toEqual([])
    expect(state.carts[USER]).toEqual(cartBefore)

    const next = review(state, later)
    expect(next).toMatchObject({ version: 2, couponCode: null, discount: '0', total: '1.01' })
    expect(next.issues).toEqual([{ lineId: 'line-001', kind: 'coupon-expired' }])
    expect(confirm(state, next, later)).toMatchObject({ status: 'created' })
  })
})
