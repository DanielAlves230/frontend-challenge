import type { z } from 'zod'
import type { ImageRef } from '@/contracts/http'
import type { NftCategory } from '@/contracts/catalog'
import type { OrderStatus } from '@/contracts/orders'
import type { quoteSchema } from '@/contracts/quotes'

/**
 * The simulated backend's own model. Plain strings/numbers (JSON-safe for
 * persistence); responses are shaped and validated through the contracts.
 */
export type CreatorRecord = { id: string; name: string; avatar: ImageRef }

export type EditionRecord = {
  id: string
  name: string
  price: string
  supply: number
  available: number
  maxPerOrder: number
}

export type NftRecord = {
  id: string
  name: string
  description: string
  category: NftCategory
  creatorId: string
  image: ImageRef
  gallery: Array<ImageRef>
  tags: Array<string>
  mintedAt: string
  featuredRank: number | null
  editions: Array<EditionRecord>
  /** Bumped on every price/availability change; carried by nft.updated. */
  version: number
}

export type UserRecord = {
  id: string
  name: string
  email: string
  avatar: ImageRef | null
}

export type SessionRecord = { token: string; userId: string; expiresAt: string }

export type CartRecord = {
  lines: Array<{ id: string; nftId: string; editionId: string; quantity: number }>
  couponCode: string | null
}

export type CouponRecord = { code: string; discountBasisPoints: number; expiresAt: string }

export type QuoteRecord = z.input<typeof quoteSchema>

export type OrderRecord = {
  id: string
  userId: string
  idempotencyKey: string
  status: OrderStatus
  version: number
  /** Snapshot of the confirmed quote: later catalog changes never touch it. */
  quote: QuoteRecord
}

export const MOCK_SCHEMA_VERSION = 2

export type MockState = {
  schemaVersion: typeof MOCK_SCHEMA_VERSION
  scenarioId: string
  creators: Record<string, CreatorRecord>
  nfts: Record<string, NftRecord>
  users: Record<string, UserRecord>
  sessions: Record<string, SessionRecord>
  /** By user id. */
  carts: Record<string, CartRecord>
  /** The open quote of each collector, by user id. */
  quotes: Record<string, QuoteRecord>
  coupons: Record<string, CouponRecord>
  networkFee: string
  orders: Array<OrderRecord>
  /** How many times each scenario fault fired (persisted so refresh keeps determinism). */
  faultUses: Record<string, number>
  eventSeq: number
}
