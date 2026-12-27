import type { Quote } from '@/contracts/quotes'
import { defineEventHandler } from '@/shared/realtime'

/**
 * A quoted NFT changed: ask the API for a new quote (the client never
 * recalculates totals). `diffQuote` then tells whether to confirm again.
 */
export const pricingRealtimeHandlers = [
  defineEventHandler('nft.updated', (event, { queryClient }) => {
    void queryClient.invalidateQueries({
      predicate: ({ queryKey, state }) => {
        if (queryKey[0] !== 'private' || queryKey[2] !== 'quote') return false
        const quote = state.data as Quote | undefined
        return !quote || quote.lines.some((line) => line.nftId === event.data.nftId)
      },
    })
  }),
]
