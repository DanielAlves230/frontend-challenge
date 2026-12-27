import { EthAmount, type EthDecimal } from '@/shared/kernel'

/** Full precision: the collector must see the exact amount being approved. */
export const eth = (amount: EthDecimal) =>
  `${EthAmount.format(amount, { maxFractionDigits: 18 })} ETH`
