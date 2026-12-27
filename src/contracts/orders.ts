import { z } from 'zod'
import { OrderId, QuoteId } from '@/shared/kernel'

/** `confirmed` and `rejected` are terminal: an order never leaves them. */
export const ORDER_STATUSES = ['pending', 'confirmed', 'rejected'] as const
export const orderStatusSchema = z.enum(ORDER_STATUSES)
export type OrderStatus = z.infer<typeof orderStatusSchema>

export const TERMINAL_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set(['confirmed', 'rejected'])

/**
 * POST /orders body: the exact quote the collector confirmed.
 * `walletId`, `network` and `collector` join with the wallets slice.
 */
export const createOrderRequestSchema = z.object({
  quoteId: QuoteId,
  quoteVersion: z.number().int().min(1),
})
export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>

export const orderSchema = z.object({
  id: OrderId,
  status: orderStatusSchema,
  version: z.number().int().min(1),
  /** Only confirmed orders have a receipt; its schema lands with that slice. */
  receipt: z.null(),
  rejectionReason: z.string().nullable(),
})
export type Order = z.infer<typeof orderSchema>
