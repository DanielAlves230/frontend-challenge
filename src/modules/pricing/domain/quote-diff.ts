import type { Quote, QuoteLine } from '@/contracts/quotes'
import type { EthDecimal } from '@/shared/kernel'

type Change<Kind extends string, Value> = { kind: Kind; reviewed: Value; current: Value }

export type QuoteChange =
  | (Change<'unit-price', EthDecimal> & { line: QuoteLine })
  | (Change<'availability' | 'quantity', number> & { line: QuoteLine })
  | Change<'coupon', string | null>
  | Change<'discount' | 'network-fee', EthDecimal>

function diffLine(before: QuoteLine, line: QuoteLine): Array<QuoteChange> {
  const changes: Array<QuoteChange> = []
  if (before.quantity !== line.quantity) {
    changes.push({ kind: 'quantity', line, reviewed: before.quantity, current: line.quantity })
  }
  if (before.unitPrice !== line.unitPrice) {
    changes.push({ kind: 'unit-price', line, reviewed: before.unitPrice, current: line.unitPrice })
  }
  if (before.available !== line.available) {
    changes.push({
      kind: 'availability',
      line,
      reviewed: before.available,
      current: line.available,
    })
  }
  return changes
}

/**
 * QuoteDiff: what changed between the quote the collector reviewed and the
 * current one. Any change, up or down, requires a new confirmation; an empty
 * list means the reviewed terms still hold. Amounts are canonical decimal
 * strings, so comparing the strings compares the values.
 */
export function diffQuote(reviewed: Quote, current: Quote): Array<QuoteChange> {
  const changes: Array<QuoteChange> = []

  for (const line of current.lines) {
    const before = reviewed.lines.find((candidate) => candidate.lineId === line.lineId)
    if (before) changes.push(...diffLine(before, line))
    else changes.push({ kind: 'quantity', line, reviewed: 0, current: line.quantity })
  }
  for (const line of reviewed.lines) {
    if (!current.lines.some((candidate) => candidate.lineId === line.lineId)) {
      changes.push({ kind: 'quantity', line, reviewed: line.quantity, current: 0 })
    }
  }

  if (reviewed.couponCode !== current.couponCode) {
    changes.push({ kind: 'coupon', reviewed: reviewed.couponCode, current: current.couponCode })
  }
  if (reviewed.discount !== current.discount) {
    changes.push({ kind: 'discount', reviewed: reviewed.discount, current: current.discount })
  }
  if (reviewed.networkFee !== current.networkFee) {
    changes.push({
      kind: 'network-fee',
      reviewed: reviewed.networkFee,
      current: current.networkFee,
    })
  }
  return changes
}

/** A quote with an unavailable NFT (or nothing to buy) cannot be confirmed. */
export function isConfirmable(quote: Quote): boolean {
  return quote.lines.length > 0 && quote.lines.every((line) => line.available >= line.quantity)
}
