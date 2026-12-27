import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures/mock'

/**
 * The 3 BDD scenarios of docs/exigir-nova-confirmacao-quando-cotacao-muda-spec.md.
 * Price and stock change in the simulated backend and reach the UI through
 * REST or Socket.IO. The network fee is 0.01 ETH.
 */
const NFT = 'nft-001'
const EDITION = 'nft-001-standard'

const confirmButton = (page: Page) => page.getByRole('button', { name: 'Confirm quote' })
const confirmNewButton = (page: Page) => page.getByRole('button', { name: 'Confirm new quote' })

/** Confirms the reviewed quote and returns how the API answered POST /orders. */
async function confirmReviewedQuote(page: Page) {
  const response = page.waitForResponse(
    (candidate) =>
      candidate.url().endsWith('/api/v1/orders') && candidate.request().method() === 'POST',
  )
  await confirmButton(page).click()
  const body = (await (await response).json()) as { error?: { code: string } }
  return { status: (await response).status(), code: body.error?.code }
}

test.describe('Exigir nova confirmação quando a cotação muda', () => {
  test.beforeEach(({ mock }) => mock.signIn())

  test('Preço sobe entre a revisão e a confirmação', async ({ page, mock }) => {
    await test.step('Dado que revisou 2 unidades a 0.50 ETH, com total de 1.01 ETH', async () => {
      await mock.open('/checkout', 'checkout')
      await expect(page.getByTestId('line-quantity')).toHaveText('2 × 0.50 ETH')
      await expect(page.getByTestId('quote-total')).toHaveText('1.01 ETH')
    })

    await test.step('E o preço subiu para 0.60 ETH, sem que a tela tenha sido avisada', async () => {
      await mock.updateNftSilently(NFT, [{ id: EDITION, price: '0.60' }])
      await expect(page.getByTestId('quote-total')).toHaveText('1.01 ETH')
      await expect(page.getByTestId('quote-changed')).toHaveCount(0)
    })

    await test.step('Quando ele confirma a cotação de 1.01 ETH', async () => {
      expect(await confirmReviewedQuote(page)).toEqual({ status: 409, code: 'QUOTE_STALE' })
    })

    await test.step('Então vê 1.01 e 1.21 ETH, e uma nova confirmação é exigida', async () => {
      await expect(page.getByTestId('reviewed-total')).toHaveText('1.01 ETH')
      await expect(page.getByTestId('current-total')).toHaveText('1.21 ETH')
      await expect(confirmNewButton(page)).toBeEnabled()
      await expect(confirmButton(page)).toHaveCount(0)
    })

    await test.step('E nenhum pedido é enviado e as 2 unidades continuam no carrinho', async () => {
      expect(await mock.orders()).toEqual([])
      // Reloading quotes the stored cart again: this is the cart, not leftover UI state.
      await page.reload()
      await expect(page.getByTestId('line-quantity')).toHaveText('2 × 0.60 ETH')
      expect(await mock.orders()).toEqual([])
    })
  })

  test('Colecionador confirma a nova cotação depois de uma queda de preço', async ({
    page,
    mock,
  }) => {
    await test.step('Dado que revisou 2 unidades a 0.50 ETH, com total de 1.01 ETH', async () => {
      await mock.open('/checkout', 'checkout')
      await expect(page.getByTestId('line-quantity')).toHaveText('2 × 0.50 ETH')
      await expect(page.getByTestId('quote-total')).toHaveText('1.01 ETH')
      await mock.waitForRealtime()
    })

    await test.step('E o preço caiu para 0.40 ETH, e ele viu 1.01 e 0.81 ETH sem recarregar', async () => {
      await mock.updateNft(NFT, [{ id: EDITION, price: '0.40' }])
      await expect(page.getByTestId('reviewed-total')).toHaveText('1.01 ETH')
      await expect(page.getByTestId('current-total')).toHaveText('0.81 ETH')
      await expect(confirmButton(page)).toHaveCount(0)
      expect(await mock.orders()).toEqual([])
    })

    await test.step('Quando ele confirma a nova cotação de 0.81 ETH', async () => {
      await confirmNewButton(page).click()
    })

    await test.step('Então um único pedido é enviado: 2 a 0.40 ETH, total de 0.81 ETH', async () => {
      await expect(page.getByTestId('order-sent')).toContainText('pending')
      await expect(page.getByTestId('order-total')).toHaveText('0.81 ETH')
      const orders = await mock.orders()
      expect(orders).toHaveLength(1)
      expect(orders[0]).toMatchObject({
        status: 'pending',
        quote: { total: '0.81', lines: [{ nftId: NFT, quantity: 2, unitPrice: '0.4' }] },
      })
    })
  })

  test('NFT esgota antes da confirmação', async ({ page, mock }) => {
    await test.step('Dado que revisou 1 unidade a 0.50 ETH, com disponibilidade 1', async () => {
      await mock.open('/checkout', 'checkout-last-unit')
      await expect(page.getByTestId('line-quantity')).toHaveText('1 × 0.50 ETH')
      await expect(page.getByTestId('line-availability')).toHaveText('1 left')
    })

    await test.step('E a disponibilidade caiu para 0, sem que a tela tenha sido avisada', async () => {
      await mock.updateNftSilently(NFT, [{ id: EDITION, available: 0 }])
      await expect(page.getByTestId('line-availability')).toHaveText('1 left')
    })

    await test.step('Quando ele confirma essa cotação', async () => {
      expect(await confirmReviewedQuote(page)).toEqual({ status: 409, code: 'QUOTE_STALE' })
    })

    await test.step('Então nenhum pedido é enviado e não é possível confirmar', async () => {
      await expect(page.getByTestId('quote-changed')).toContainText('availability from 1 to 0')
      await expect(page.getByTestId('line-availability')).toHaveText('Unavailable')
      await expect(confirmNewButton(page)).toBeDisabled()
      expect(await mock.orders()).toEqual([])
    })

    await test.step('E o NFT continua no carrinho, indicado como indisponível', async () => {
      await page.reload()
      await expect(page.getByTestId('line-quantity')).toHaveText('1 × 0.50 ETH')
      await expect(page.getByTestId('line-availability')).toHaveText('Unavailable')
      await expect(confirmButton(page)).toBeDisabled()
    })
  })
})
