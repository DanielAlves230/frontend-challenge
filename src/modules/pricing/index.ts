/**
 * Bounded context: Pricing (Cotação).
 *
 * Owns the Quote returned by the API (subtotal, discount, network fee, total,
 * issues) and QuoteDiff: what changed between the reviewed quote and a fresh
 * one, which forces the collector to confirm again. Reacts to `nft.updated`
 * by requesting a new quote.
 */
export { diffQuote, isConfirmable, type QuoteChange } from './domain/quote-diff'
export { pricingKeys, pricingQueries } from './queries'
export { pricingRealtimeHandlers } from './realtime'
export type { Quote, QuoteLine } from '@/contracts/quotes'
