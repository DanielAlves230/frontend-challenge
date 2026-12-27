import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { pricingQueries } from '@/modules/pricing'
import { CheckoutSkeleton } from './-checkout/checkout.skeleton'
import { CheckoutView } from './-checkout/checkout-view'

export const Route = createFileRoute('/_authenticated/checkout')({
  head: () => ({ meta: [{ title: 'Checkout · NFT Marketplace' }] }),
  loader: async ({ context: { queryClient, session } }) => {
    await queryClient.ensureQueryData(pricingQueries.quote(session.user.id))
  },
  pendingComponent: CheckoutSkeleton,
  component: CheckoutPage,
})

function CheckoutPage() {
  const { session } = Route.useRouteContext()
  const userId = session.user.id
  // Subscribed (not just loaded) so a new quote re-renders the open checkout.
  const { data, isFetching, isError, refetch } = useSuspenseQuery(pricingQueries.quote(userId))
  return (
    <CheckoutView
      key={userId}
      userId={userId}
      quote={data}
      isUpdating={isFetching}
      updateFailed={isError}
      onRetryUpdate={() => void refetch()}
    />
  )
}
