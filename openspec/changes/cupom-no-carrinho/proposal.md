# Proposal

## Why

O enunciado pede "Aplicar e remover cupom, com tratamento de código inválido ou expirado" e "Exibir subtotal, desconto, taxa de rede e total coerentes com a resposta da API" (`docs/CHALLENGE.md` §3, Carrinho). Hoje `src/modules/cart/` só tem um `index.ts` vazio, e o colecionador não consegue usar cupom.

## What Changes

- O colecionador aplica 1 cupom ao carrinho e pode removê-lo.
- O carrinho mostra o resumo de valores (subtotal, desconto, taxa de rede e total) exatamente como a API devolve na cotação. Ele não calcula nenhum desses números.
- Um cupom expirado gera um aviso e não muda o resumo de valores nem os itens.

A regra "10% do subtotal, sem desconto na taxa de rede" é aplicada pela API. O carrinho mostra o resultado.

## Capabilities

### New Capabilities

- `cart-coupon`: aplicar e remover o cupom do carrinho, avisar quando ele é recusado e mostrar o resumo de valores devolvido pela API.

### Modified Capabilities

Nenhuma.

## Impact

**Código alterado:** só `src/modules/cart/`. Nenhuma dependência nova de pacote.

**Contratos consumidos** (`docs/contracts/rest.md`, ambos ainda ⏳):

- `PUT /cart/coupon` e `DELETE /cart/coupon`
- `Quote`, a resposta de `POST /quotes`

**Dependências fora desta change.** Nada disto existe hoje, e nada disto é tarefa daqui:

| Onde                   | O que falta                                                                                                    | Necessário para                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `src/contracts/`       | Schemas de `Cart` e `Quote` e o path `/cart/coupon`. O formato de `Cart` também não está definido em `rest.md` | Começar a implementação: sem eles o módulo não compila |
| `src/mock-server/`     | Endpoints de cupom e de cotação, com os cupons `PDA10` e `VERAO25` e o cálculo do desconto                     | Usar o cupom no app                                    |
| `src/modules/pricing/` | Buscar a cotação e buscá-la de novo quando o cupom muda                                                        | Usar o cupom no app                                    |
| `src/routes/cart.tsx`  | Trocar o placeholder pela tela que junta cotação e carrinho                                                    | O colecionador ver o cupom                             |

Ao fim desta change, o módulo fica pronto e testado contra respostas no formato do contrato. O cupom só aparece para o colecionador quando as quatro dependências existirem.

**Fora do escopo:** pagamento e pedidos (`src/modules/checkout/`) e os demais contextos.
