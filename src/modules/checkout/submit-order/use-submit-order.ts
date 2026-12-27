import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { pricingKeys, type Quote } from '@/modules/pricing'
import { isApiError } from '@/shared/http'
import { createOrder } from '../api'

/** The API refused the order because the confirmed quote no longer holds. */
const isQuoteRefusal = (error: unknown) =>
  isApiError(error) && error.is('QUOTE_STALE', 'AVAILABILITY_CONFLICT')

/**
 * Sends the order for the quote the collector confirmed. On a quote refusal,
 * the current quote is loaded before the mutation settles, so the screen can
 * show what changed.
 */
export function useSubmitOrder(userId: string) {
  const queryClient = useQueryClient()
  const [attemptId] = useState(() => crypto.randomUUID())

  const mutation = useMutation({
    // Same quote → same key: a repeated click or a retry recovers the same order.
    mutationFn: (quote: Quote) =>
      createOrder(
        { quoteId: quote.id, quoteVersion: quote.version },
        `${attemptId}:${quote.id}:${quote.version}`,
      ),
    onError: async (error) => {
      if (isQuoteRefusal(error)) {
        await queryClient.invalidateQueries({ queryKey: pricingKeys.quote(userId) })
      }
    },
  })

  return { ...mutation, wasRefused: isQuoteRefusal(mutation.error) }
}
