# Tasks

Pré-requisito, fora desta change: os schemas de `Cart` e `Quote` e o path `/cart/coupon` existem em `src/contracts/`. Sem eles, não comece. Todas as tarefas alteram só `src/modules/cart/`.

## 1. Resumo de valores

- [ ] 1.1 Escrever em `coupon/coupon.test.ts` o teste do cenário "aplicar um cupom válido", com `apiRequest` substituído por um dublê e a cotação do cenário já pronta. Verificar que ele falha por falta da implementação
- [ ] 1.2 Criar `quote-values/quote-values.tsx`, que recebe `Quote` e mostra os quatro valores com `EthAmount.format`, sem somar nem subtrair, com `aria-busy` durante a atualização. Verificar que, com a cotação do cenário, o HTML renderizado mostra 1.00, 0.10, 0.01 e 0.91 ETH

## 2. Aplicar o cupom

- [ ] 2.1 Criar em `api.ts` a função `applyCoupon(code)` (`PUT /cart/coupon`) e em `coupon/coupon-mutations.ts` a mutation que chama `onSettled` ao terminar. Verificar que o teste de 1.1 passa e confere método, path e corpo `{ code }`
- [ ] 2.2 Escrever o teste do cenário "cupom expirado não muda o carrinho", com o dublê rejeitando com `COUPON_EXPIRED`. Ele confere o aviso, o desconto 0.00 ETH, o total 1.01 ETH e a quantidade 2 na cotação. Verificar que ele falha por falta do aviso
- [ ] 2.3 Criar `coupon/coupon-form.tsx` com campo rotulado e aviso associado por `aria-describedby` e `aria-invalid`, e a leitura do erro em `coupon-mutations.ts` (expirado ou genérico). Verificar que o teste de 2.2 passa

## 3. Remover o cupom

- [ ] 3.1 Escrever o teste do cenário "remover o cupom devolve o total sem desconto". Verificar que ele falha por falta da implementação
- [ ] 3.2 Criar `removeCoupon()` (`DELETE /cart/coupon`) e sua mutation, e mostrar em `coupon-form.tsx` o cupom aplicado (`quote.couponCode`) com o botão de remover. Verificar que o teste de 3.1 passa

## 4. Interface do módulo

- [ ] 4.1 Criar `coupon/cart-coupon.tsx`, que liga as mutations ao formulário, desabilita os controles durante o envio e anuncia o resultado com `useAnnounce()`, com o callback de atualização como prop obrigatória. Verificar com `pnpm typecheck`
- [ ] 4.2 Exportar `CartCoupon` e `QuoteValues` em `index.ts` e atualizar o comentário de status do arquivo. Verificar com `pnpm lint`, que confere as regras entre contextos

## 5. Verificação final

- [ ] 5.1 Rodar `pnpm typecheck`, `pnpm lint`, `pnpm test:unit` e `pnpm test:e2e` e verificar que todos passam
- [ ] 5.2 Verificar com `git status` que a implementação só alterou arquivos em `src/modules/cart/`, além do progresso em `openspec/changes/cupom-no-carrinho/tasks.md`

## Workflow follow-up

- Conferir os três cenários no app, com E2E, quando a API simulada, a cotação e a tela `/cart` existirem.
