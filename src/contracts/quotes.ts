import { z } from 'zod'
import {
  CartLineId,
  EditionId,
  NftId,
  QuoteId,
  ethDecimalSchema,
  quantitySchema,
} from '@/shared/kernel'

export const quoteLineSchema = z.object({
  lineId: CartLineId,
  nftId: NftId,
  editionId: EditionId,
  quantity: quantitySchema,
  unitPrice: ethDecimalSchema,
  lineTotal: ethDecimalSchema,
  available: z.number().int().min(0),
})
export type QuoteLine = z.infer<typeof quoteLineSchema>

export const quoteIssueSchema = z.object({
  lineId: CartLineId,
  kind: z.enum(['price-changed', 'insufficient-stock', 'sold-out', 'coupon-expired']),
})

/** POST /quotes → 200 Quote. The reference for closing an order; `version` grows when its terms change. */
export const quoteSchema = z.object({
  id: QuoteId,
  version: z.number().int().min(1),
  lines: z.array(quoteLineSchema),
  subtotal: ethDecimalSchema,
  discount: ethDecimalSchema,
  networkFee: ethDecimalSchema,
  total: ethDecimalSchema,
  couponCode: z.string().nullable(),
  issues: z.array(quoteIssueSchema),
  expiresAt: z.iso.datetime(),
})
export type Quote = z.infer<typeof quoteSchema>
