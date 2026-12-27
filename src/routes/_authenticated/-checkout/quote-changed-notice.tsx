import type { Quote, QuoteChange, QuoteLine } from '@/modules/pricing'
import { eth } from './format-eth'

type NameOf = (line: QuoteLine) => string

function describeChange(change: QuoteChange, nameOf: NameOf): string {
  switch (change.kind) {
    case 'unit-price':
      return `${nameOf(change.line)}: price from ${eth(change.reviewed)} to ${eth(change.current)}`
    case 'availability':
      return `${nameOf(change.line)}: availability from ${change.reviewed} to ${change.current}`
    case 'quantity':
      return `${nameOf(change.line)}: quantity from ${change.reviewed} to ${change.current}`
    case 'coupon':
      return `Coupon: from ${change.reviewed ?? 'none'} to ${change.current ?? 'none'}`
    case 'discount':
      return `Discount: from ${eth(change.reviewed)} to ${eth(change.current)}`
    case 'network-fee':
      return `Network fee: from ${eth(change.reviewed)} to ${eth(change.current)}`
  }
}

/** Reviewed × current values. Screen readers hear it through `useAnnounce` in the view. */
export function QuoteChangedNotice({
  reviewed,
  current,
  changes,
  orderRefused,
  confirmable,
  nameOf,
}: {
  reviewed: Quote
  current: Quote
  changes: ReadonlyArray<QuoteChange>
  orderRefused: boolean
  confirmable: boolean
  nameOf: NameOf
}) {
  return (
    <section
      aria-labelledby="quote-changed-title"
      data-testid="quote-changed"
      className="flex flex-col gap-4 rounded-lg border-2 border-primary bg-card p-4"
    >
      <h2 id="quote-changed-title" className="text-xl font-semibold">
        The quote changed since you reviewed it
      </h2>
      <dl className="grid grid-cols-2 gap-2 font-mono text-sm [&>dd]:text-right">
        <dt>Reviewed total</dt>
        <dd data-testid="reviewed-total">{eth(reviewed.total)}</dd>
        <dt>Current total</dt>
        <dd data-testid="current-total">{eth(current.total)}</dd>
      </dl>
      <ul className="list-disc pl-5 text-sm">
        {changes.map((change) => {
          const text = describeChange(change, nameOf)
          return <li key={text}>{text}</li>
        })}
      </ul>
      <p className="text-sm">
        {orderRefused && 'No order was sent. '}Your items are still in the cart.{' '}
        {confirmable
          ? 'To buy, confirm the new quote.'
          : 'This quote cannot be confirmed while it has an unavailable NFT.'}
      </p>
    </section>
  )
}
