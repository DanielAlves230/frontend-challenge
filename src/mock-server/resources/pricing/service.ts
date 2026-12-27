import { EthAmount } from '@/shared/kernel'
import type { MockState, QuoteRecord } from '../../db/state'

type QuoteTerms = Omit<QuoteRecord, 'id' | 'version' | 'expiresAt'>

const QUOTE_TTL_MS = 10 * 60_000

/** Prices the collector's cart with what holds right now: catalog, stock, coupon and fee. */
function priceCart(state: MockState, userId: string, now: number): QuoteTerms {
  const cart = state.carts[userId] ?? { lines: [], couponCode: null }

  const lines = cart.lines.map(({ id, nftId, editionId, quantity }) => {
    const edition = state.nfts[nftId]?.editions.find((candidate) => candidate.id === editionId)
    if (!edition) throw new Error(`Fixture error: edition ${editionId} not found`)
    const unitPrice = EthAmount.parse(edition.price)
    return {
      lineId: id,
      nftId,
      editionId,
      quantity,
      unitPrice,
      lineTotal: EthAmount.mul(unitPrice, quantity),
      available: edition.available,
    }
  })

  const coupon = cart.couponCode === null ? undefined : state.coupons[cart.couponCode]
  const couponExpired = coupon !== undefined && Date.parse(coupon.expiresAt) <= now
  const liveCoupon = couponExpired ? undefined : coupon

  const issues: QuoteTerms['issues'] = []
  for (const { lineId, quantity, available } of lines) {
    if (available === 0) issues.push({ lineId, kind: 'sold-out' })
    else if (available < quantity) issues.push({ lineId, kind: 'insufficient-stock' })
    if (couponExpired) issues.push({ lineId, kind: 'coupon-expired' })
  }

  const subtotal = EthAmount.add(...lines.map((line) => line.lineTotal))
  const discount = EthAmount.percent(subtotal, liveCoupon?.discountBasisPoints ?? 0)
  const networkFee = lines.length > 0 ? EthAmount.parse(state.networkFee) : EthAmount.zero

  return {
    lines,
    subtotal,
    discount,
    networkFee,
    total: EthAmount.add(EthAmount.sub(subtotal, discount), networkFee),
    couponCode: liveCoupon?.code ?? null,
    issues,
  }
}

function hasTerms(quote: QuoteRecord, terms: QuoteTerms): boolean {
  const { id: _id, version: _version, expiresAt: _expiresAt, ...quoted } = quote
  return JSON.stringify(quoted) === JSON.stringify(terms)
}

/** Each collector has one open quote; it gets a new version only when its terms change. */
export function issueQuote(draft: MockState, userId: string, now = Date.now()): QuoteRecord {
  const terms = priceCart(draft, userId, now)
  const previous = draft.quotes[userId]
  const version = !previous ? 1 : previous.version + (hasTerms(previous, terms) ? 0 : 1)
  const quote: QuoteRecord = {
    id: `quote-${userId}`,
    version,
    ...terms,
    expiresAt: new Date(now + QUOTE_TTL_MS).toISOString(),
  }
  draft.quotes[userId] = quote
  return quote
}

/**
 * The referenced quote, if it is the collector's latest and its terms still
 * hold; otherwise null (stale). Any change counts, including a price drop.
 */
export function findCurrentQuote(
  state: MockState,
  userId: string,
  ref: { quoteId: string; quoteVersion: number },
  now = Date.now(),
): QuoteRecord | null {
  const quote = state.quotes[userId]
  if (!quote || quote.id !== ref.quoteId || quote.version !== ref.quoteVersion) return null
  return hasTerms(quote, priceCart(state, userId, now)) ? quote : null
}
