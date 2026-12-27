import type { ApiErrorCode } from '@/contracts/errors'
import type { MockState, OrderRecord } from '../../db/state'
import { findCurrentQuote } from '../pricing/service'

type OrderAttempt = {
  userId: string
  idempotencyKey: string
  quoteId: string
  quoteVersion: number
}

type CreateOrderResult =
  | { status: 'created' | 'existing'; order: OrderRecord }
  | { status: 'refused'; code: ApiErrorCode; message: string }

const refused = (code: ApiErrorCode, message: string): CreateOrderResult => ({
  status: 'refused',
  code,
  message,
})

/**
 * Final guard of the reconfirmation rule: an order is created only with the
 * quote the collector confirmed, and only while that quote still holds.
 * A refusal changes nothing, cart included.
 */
export function createOrder(
  draft: MockState,
  { userId, idempotencyKey, quoteId, quoteVersion }: OrderAttempt,
  now = Date.now(),
): CreateOrderResult {
  const existing = draft.orders.find(
    (order) => order.userId === userId && order.idempotencyKey === idempotencyKey,
  )
  if (existing) {
    return existing.quote.id === quoteId && existing.quote.version === quoteVersion
      ? { status: 'existing', order: existing }
      : refused('IDEMPOTENCY_CONFLICT', 'This Idempotency-Key was used for another order')
  }

  const quote = findCurrentQuote(draft, userId, { quoteId, quoteVersion }, now)
  if (!quote) return refused('QUOTE_STALE', 'The quote changed since it was reviewed')
  if (quote.lines.length === 0) return refused('VALIDATION_FAILED', 'The cart is empty')
  if (quote.lines.some((line) => line.available < line.quantity)) {
    return refused('AVAILABILITY_CONFLICT', 'An item is not available in the requested quantity')
  }

  const order: OrderRecord = {
    id: `order-${String(draft.orders.length + 1).padStart(6, '0')}`,
    userId,
    idempotencyKey,
    status: 'pending',
    version: 1,
    quote: structuredClone(quote),
  }
  draft.orders.push(order)
  return { status: 'created', order }
}
