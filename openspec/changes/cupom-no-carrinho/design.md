# Design

## Context

Motivação e dependências externas: ver `proposal.md`. O que restringe a solução:

- `ARCHITECTURE.md` (Estado do carrinho): subtotal, desconto, taxa e total vêm sempre da cotação. O cliente só formata.
- `CONTEXT_MAP` (`eslint.config.js`): `pricing` pode importar `cart`, mas `cart` não pode importar `pricing`.
- `PUT` e `DELETE /cart/coupon` respondem `Cart`. Os quatro valores do resumo só existem em `Quote`.
- O Vitest roda em `node` e só inclui `src/**/*.test.ts`. Não há biblioteca de teste de DOM.

## Goals / Non-Goals

**Goals:**

- Entregar o cupom e o resumo como peças que a rota `/cart` só precisa compor.
- Testar os três cenários da spec dentro de `src/modules/cart/`.

**Non-Goals:**

- Buscar a cotação, que é responsabilidade de `pricing`.
- Listar, adicionar ou alterar itens, e tratar o carrinho de visitante.

## Decisions

### 1. A cotação chega por prop

Os componentes do carrinho recebem um `Quote`, com o tipo vindo de `@/contracts`. A rota obtém a cotação em `pricing` e a repassa.

- *Alternativa: `cart` chamar `POST /quotes`.* Descartada: duplicaria a responsabilidade de `pricing`.
- *Alternativa: `cart` importar `pricing`.* Descartada: o lint proíbe e criaria um ciclo.

### 2. O carrinho avisa que o cupom mudou, e quem o usa atualiza a cotação

As mutations de aplicar e remover recebem um callback `onSettled`. A rota o usa para buscar a cotação de novo. Isso segue a regra de `docs/GUIDELINES.md` de invalidar no `onSettled`, sem que `cart` conheça as query keys de `pricing`.

Enquanto a nova cotação não chega, o resumo continua mostrando a anterior com `aria-busy`, controlado por uma prop.

### 3. Sem atualização otimista

O desconto só aparece quando a API o devolve. Mostrar um valor antes exigiria calculá-lo no cliente. Além disso, um cupom recusado não precisa de rollback, porque nada mudou na tela.

### 4. A recusa é identificada pelo código do erro

`COUPON_EXPIRED` mostra o aviso de cupom expirado, associado ao campo com `aria-describedby` e `aria-invalid` e anunciado com `useAnnounce()`. Qualquer outro erro mostra uma mensagem genérica de que não foi possível aplicar o cupom. Os textos ficam em inglês, como no resto da interface.

### 5. Estrutura

```
src/modules/cart/
├── index.ts                 ← exporta CartCoupon e QuoteValues
├── api.ts                   ← applyCoupon(code), removeCoupon()
├── coupon/
│   ├── cart-coupon.tsx      ← liga as mutations ao formulário
│   ├── coupon-form.tsx      ← apresentação: campo, aviso, cupom aplicado, remover
│   ├── coupon-mutations.ts  ← opções das mutations e leitura do erro
│   └── coupon.test.ts       ← os três cenários
└── quote-values/
    └── quote-values.tsx     ← os quatro valores, com EthAmount.format
```

O nome é `QuoteValues` porque `docs/GUIDELINES.md` pede `Quote`, não `Summary`.

### 6. Testes com respostas no formato do contrato

`coupon.test.ts` substitui `apiRequest` por um dublê, executa as mutations com um `QueryClient` e renderiza os componentes de apresentação com `react-dom/server`. As cotações do teste trazem os valores dos cenários já prontos, como a API os devolveria.

- *Alternativa: usar `src/mock-server`.* Descartada: o lint proíbe que `cart` o importe.
- *Alternativa: instalar uma biblioteca de teste de DOM.* Descartada: exigiria pacote novo e mudança fora da pasta.

## Risks / Trade-offs

- [As dependências ainda não existem] → A implementação só começa com os contratos em `src/contracts/`. As demais dependências só são necessárias para usar o cupom no app.
- [O teste não prova que a API calcula os 10% corretamente] → O cálculo deve ser testado no serviço de `src/mock-server/`, e o fluxo completo em `e2e/`, junto com as dependências.
- [A rota pode esquecer de atualizar a cotação] → O callback é uma prop obrigatória, e o typecheck acusa a falta dele.

## Lacunas conhecidas

- **Código inexistente (`COUPON_INVALID`)**: o enunciado pede tratamento de código inválido, mas nenhum cenário o cobre. Nesta change ele cai na mensagem genérica da decisão 4, sem aviso próprio e sem teste de aceite.

## Open Questions

- **O que acontece ao aplicar um segundo cupom quando já existe um?** O enunciado não diz se ele substitui o atual ou é recusado, e isso ainda não foi decidido. Até lá, o campo continua visível com um cupom aplicado, o carrinho envia o código e mostra o que a API responder. Isso não define a regra, que fica com a API. Nenhuma tarefa ou teste desta change assume uma resposta.
