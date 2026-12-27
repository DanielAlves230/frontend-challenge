import { useQueries } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { catalogQueries } from '@/modules/catalog'
import { useSubmitOrder } from '@/modules/checkout'
import { diffQuote, isConfirmable, type Quote, type QuoteLine } from '@/modules/pricing'
import { useAnnounce } from '@/shared/a11y'
import { Button } from '@/shared/ui/button'
import { eth } from './format-eth'
import { QuoteChangedNotice } from './quote-changed-notice'

/** The quote only carries ids; names come from the catalog. */
function useLineNames(lines: ReadonlyArray<QuoteLine>) {
  const nftIds = [...new Set(lines.map((line) => line.nftId))]
  const details = useQueries({ queries: nftIds.map((nftId) => catalogQueries.detail(nftId)) })
  return (line: QuoteLine) => {
    const nft = details[nftIds.indexOf(line.nftId)]?.data
    const edition = nft?.editions.find((candidate) => candidate.id === line.editionId)
    return nft && edition ? `${nft.name} · ${edition.name}` : line.nftId
  }
}

function availabilityLabel({ available, quantity }: QuoteLine) {
  if (available === 0) return 'Unavailable'
  return available < quantity ? `Only ${available} left` : `${available} left`
}

/**
 * Review and confirmation of a quote. `reviewed` is what the collector last
 * approved or first saw; `quote` is the current one. While they differ, the
 * only way to send an order is to confirm the current quote.
 */
export function CheckoutView({
  userId,
  quote,
  isUpdating,
  updateFailed,
  onRetryUpdate,
}: {
  userId: string
  quote: Quote
  isUpdating: boolean
  updateFailed: boolean
  onRetryUpdate: () => void
}) {
  const announce = useAnnounce()
  const [reviewed, setReviewed] = useState(quote)
  const submit = useSubmitOrder(userId)
  const nameOf = useLineNames([...quote.lines, ...reviewed.lines])

  const changes = diffQuote(reviewed, quote)
  const isStale = changes.length > 0 && !submit.isSuccess
  const confirmable = isConfirmable(quote)

  const announcement = isStale
    ? `The quote changed. Reviewed total ${eth(reviewed.total)}, current total ${eth(quote.total)}. ` +
      (confirmable ? 'Confirm the new quote to buy.' : 'An NFT is unavailable.')
    : ''
  useEffect(() => {
    if (announcement) announce(announcement, 'assertive')
  }, [announce, announcement])

  if (submit.isSuccess) {
    return (
      <section
        role="status"
        data-testid="order-sent"
        className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 sm:px-8"
      >
        <h1 className="text-3xl font-semibold">Order sent</h1>
        <p>
          Order {submit.data.id} is <strong>{submit.data.status}</strong>. Total:{' '}
          <span data-testid="order-total">{eth(submit.variables.total)}</span>
        </p>
      </section>
    )
  }

  const confirm = () => {
    setReviewed(quote)
    submit.mutate(quote)
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold">Checkout</h1>

      {isStale && (
        <QuoteChangedNotice
          reviewed={reviewed}
          current={quote}
          changes={changes}
          orderRefused={submit.wasRefused}
          confirmable={confirmable}
          nameOf={nameOf}
        />
      )}
      {!isStale && submit.isError && (
        <p role="alert" className="rounded-lg border-2 border-destructive bg-card p-4">
          We could not complete the confirmation. Your items are still in the cart. Please try
          again.
        </p>
      )}

      {quote.lines.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Items">
          {quote.lines.map((line) => (
            <li
              key={line.lineId}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-card p-4 font-mono text-sm"
            >
              <span className="font-sans text-base font-semibold">{nameOf(line)}</span>
              <span data-testid="line-quantity">
                {line.quantity} × {eth(line.unitPrice)}
              </span>
              <span data-testid="line-availability">{availabilityLabel(line)}</span>
            </li>
          ))}
        </ul>
      )}

      <dl
        aria-busy={isUpdating}
        className="grid grid-cols-2 gap-2 rounded-lg bg-card p-4 font-mono text-sm [&>dd]:text-right"
      >
        <dt>Subtotal</dt>
        <dd>{eth(quote.subtotal)}</dd>
        <dt>Discount{quote.couponCode && ` (${quote.couponCode})`}</dt>
        <dd>{eth(quote.discount)}</dd>
        <dt>Network fee</dt>
        <dd>{eth(quote.networkFee)}</dd>
        <dt className="font-bold">Total</dt>
        <dd className="font-bold" data-testid="quote-total">
          {eth(quote.total)}
        </dd>
      </dl>

      {updateFailed && (
        <div role="alert" className="flex flex-wrap items-center gap-4">
          <p>We could not update the quote.</p>
          <Button variant="outline" onClick={onRetryUpdate}>
            Try again
          </Button>
        </div>
      )}

      <Button
        size="lg"
        className="w-full sm:w-auto sm:self-end"
        disabled={!confirmable || isUpdating || updateFailed || submit.isPending}
        onClick={confirm}
      >
        {isStale ? 'Confirm new quote' : 'Confirm quote'}
      </Button>
    </section>
  )
}
