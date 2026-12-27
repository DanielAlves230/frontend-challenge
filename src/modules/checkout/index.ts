/**
 * Bounded context: Checkout & Orders (Pagamento e pedidos).
 *
 * Owns the CheckoutDraft, the checkout state machine, idempotent order
 * submission, pending/confirmed/rejected recovery and the Receipt snapshot.
 * Reacts to `order.updated`.
 *
 * Status: order submission with the confirmed quote. The rest lands with the
 * checkout slice.
 */
export { useSubmitOrder } from './submit-order/use-submit-order'
