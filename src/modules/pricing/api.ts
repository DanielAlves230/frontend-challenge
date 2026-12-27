import { apiPaths } from '@/contracts/http'
import { quoteSchema } from '@/contracts/quotes'
import { apiRequest } from '@/shared/http'

/** Quotes the collector's current cart. */
export function requestQuote(signal?: AbortSignal) {
  return apiRequest(quoteSchema, { method: 'POST', url: apiPaths.quotes, data: {}, signal })
}
