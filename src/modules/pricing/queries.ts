import { queryOptions } from '@tanstack/react-query'
import { realtimeQueryMeta } from '@/shared/realtime'
import { requestQuote } from './api'

export const pricingKeys = {
  quote: (userId: string) => ['private', userId, 'quote'] as const,
}

export const pricingQueries = {
  quote: (userId: string) =>
    queryOptions({
      queryKey: pricingKeys.quote(userId),
      queryFn: ({ signal }) => requestQuote(signal),
      meta: realtimeQueryMeta,
    }),
}
