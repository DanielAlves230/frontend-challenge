# Cupom no carrinho Specification

## Problem Statement

O colecionador ainda não consegue usar um cupom no carrinho. Ele precisa ver o desconto no resumo de valores antes de pagar e poder desistir do cupom. Um cupom recusado não pode alterar o que ele já separou.

## Goals

- [ ] O colecionador aplica 1 cupom de 10% e vê os quatro números do resumo de valores corretos: 1.00, 0.10, 0.01 e 0.91 ETH no exemplo.
- [ ] O colecionador remove o cupom e o total volta ao valor sem desconto: 1.01 ETH no exemplo.
- [ ] Um cupom recusado deixa o resumo de valores e os itens iguais ao que eram.

## Out of Scope

| Feature                                               | Reason                                                                  |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| Mais de 1 cupom aplicado ao mesmo tempo               | A regra do pedido limita o carrinho a 1 cupom                           |
| Desconto sobre a taxa de rede                         | A regra do pedido exclui a taxa de rede                                 |
| Cupom na cotação desatualizada, no pedido e no recibo | Pertence ao contexto Pagamento e pedidos; o pedido trata só do Carrinho |

---

## Must never

As três linhas saem da regra do pedido. A pergunta Q10 confirma se falta alguma.

| #   | Must never                                  | Criterion |
| --- | ------------------------------------------- | --------- |
| N1  | Um cupom recusado muda o resumo de valores  | CUPOM-06  |
| N2  | Um cupom recusado muda os itens do carrinho | CUPOM-07  |
| N3  | A taxa de rede recebe desconto              | CUPOM-03  |

## External behavior

None - nenhum terceiro é chamado: a API é o backend simulado do próprio repositório (`src/mock-server`).

## Assumptions & Open Questions

Nenhuma linha abaixo foi decidida. "Chosen default" é só a recomendação de cada pergunta e não virou critério.

| Assumption / decision                                                                                                                                                                 | Chosen default                                                                                                      | Rationale                                                                                                                                                       | Confirmed? |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Q1. O carrinho ainda não existe: `/cart` é um placeholder e `src/modules/cart` está vazio. Esta feature inclui o carrinho básico (itens e resumo de valores) ou espera outra feature? | Esperar: o carrinho básico é outra feature, feita antes                                                             | Sem itens e resumo de valores, nenhum cenário pode ser executado; juntar os dois aumenta muito o escopo                                                         | n          |
| Q2. Já há um cupom aplicado e o colecionador aplica outro, válido. O novo substitui o atual ou é recusado?                                                                            | Recusar até ele remover o atual                                                                                     | O pedido só diz "1 cupom"; recusar evita trocar o desconto sem o colecionador perceber                                                                          | n          |
| Q3. O código não existe (cupom inválido). O aviso é diferente do aviso de cupom expirado?                                                                                             | Sim, um aviso próprio de cupom inválido                                                                             | O glossário separa os dois motivos e a API tem `COUPON_INVALID` e `COUPON_EXPIRED`; os cenários só cobrem o expirado. CUPOM-06 e CUPOM-07 já valem para os dois | n          |
| Q4. O cupom expira depois de aplicado, com o carrinho aberto. O que acontece?                                                                                                         | Remover o desconto e avisar que o cupom está expirado                                                               | Manter o desconto mostraria um total que a API não aceita mais ao fechar o pedido                                                                               | n          |
| Q5. Até que instante vale um cupom que "expirou em 01/03/2026"?                                                                                                                       | Já está expirado a partir de 01/03/2026 00:00 UTC                                                                   | O cenário não diz se o dia 01/03 ainda vale; os contratos usam datas em UTC                                                                                     | n          |
| Q6. O visitante (sem sessão) também pode aplicar cupom? Se puder, o cupom continua no carrinho após o login?                                                                          | Sim para os dois                                                                                                    | O pedido só cita o colecionador, que em `docs/DOMINIOS.md` é o usuário autenticado; o visitante também monta carrinho                                           | n          |
| Q7. O cupom aplicado continua após recarregar a página?                                                                                                                               | Sim                                                                                                                 | `ARCHITECTURE.md` (planejado) diz que o cupom é parte do carrinho, e o enunciado mantém o carrinho após refresh                                                 | n          |
| Q8. Como tratar o texto digitado: " pda10 " vale como "PDA10"? E o campo vazio? E um carrinho sem itens?                                                                              | Ignorar espaços nas pontas e maiúsculas/minúsculas; não permitir aplicar com campo vazio nem com carrinho sem itens | Nenhum cenário cobre essas entradas                                                                                                                             | n          |
| Q9. A API falha ou não responde ao aplicar ou remover. O que o colecionador vê?                                                                                                       | O carrinho fica como estava, com aviso de falha e opção de tentar de novo                                           | Uma falha de rede não é uma recusa do cupom, então a regra do pedido não a cobre                                                                                | n          |
| Q10. O que mais nunca pode acontecer, além de N1 a N3?                                                                                                                                | Nada além de N1 a N3                                                                                                | As três linhas vêm da sua regra; só você sabe se há outro dano a evitar                                                                                         | n          |
| Q11. Qual é o texto do aviso e em que idioma? Há um frame do Figma do carrinho a seguir?                                                                                              | "Este cupom está expirado."; exportar o frame do carrinho para `captures/` antes do design                          | A tela atual está em inglês ("Your cart"); o enunciado aponta para o Figma, mas nenhuma captura veio com o pedido                                               | n          |

**Open questions:** Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10 e Q11 - todas esperam resposta antes da aprovação. Q1 bloqueia o início do trabalho.

## Answers

none - no question was asked

## User Stories

Exemplo usado nos critérios (**carrinho de exemplo**): 1 item de quantidade 2 e preço 0.50 ETH, taxa de rede de 0.01 ETH, nenhum cupom, total 1.01 ETH.

### P1: Aplicar um cupom ⭐ MVP

**User Story**: As a colecionador, I want aplicar um cupom ao carrinho so that eu pague menos pelos itens.

**Why P1**: É a função central da feature.

**Acceptance Criteria**:

1. **CUPOM-01** WHEN o colecionador aplica ao carrinho de exemplo o cupom "PDA10", de 10% e dentro da validade, THEN o resumo de valores SHALL mostrar subtotal 1.00 ETH, desconto 0.10 ETH, taxa de rede 0.01 ETH e total 0.91 ETH
2. **CUPOM-02** WHILE um cupom de 10% está aplicado, o resumo de valores SHALL mostrar um desconto igual a 10% do subtotal
3. **CUPOM-03** WHILE um cupom está aplicado, o resumo de valores SHALL mostrar a taxa de rede sem nenhum desconto
4. **CUPOM-04** The carrinho SHALL ter no máximo 1 cupom aplicado

**Independent Test**: aplicar "PDA10" ao carrinho de exemplo e conferir os quatro números do resumo de valores.

---

### P1: Recusar um cupom sem mudar o carrinho

**User Story**: As a colecionador, I want saber que o cupom foi recusado sem perder nada so that eu continue a compra com os mesmos itens e valores.

**Why P1**: A regra do pedido proíbe que uma recusa altere o carrinho.

**Acceptance Criteria**:

1. **CUPOM-05** IF o colecionador aplica o cupom "VERAO25", que expirou em 01/03/2026, THEN o carrinho SHALL avisar que o cupom está expirado
2. **CUPOM-06** IF um cupom é recusado THEN o resumo de valores SHALL manter o subtotal, o desconto, a taxa de rede e o total que mostrava antes (com "VERAO25" no carrinho de exemplo: desconto 0.00 ETH e total 1.01 ETH)
3. **CUPOM-07** IF um cupom é recusado THEN o carrinho SHALL manter os mesmos itens com as mesmas quantidades (com "VERAO25" no carrinho de exemplo: o item continua com quantidade 2)

**Independent Test**: aplicar "VERAO25" ao carrinho de exemplo; ver o aviso, os mesmos valores e o mesmo item.

---

### P1: Remover o cupom

**User Story**: As a colecionador, I want remover o cupom aplicado so that o carrinho volte ao total sem desconto.

**Why P1**: O pedido inclui aplicar e remover.

**Acceptance Criteria**:

1. **CUPOM-08** WHEN o colecionador remove o cupom "PDA10" de um carrinho com subtotal 1.00 ETH, desconto 0.10 ETH e total 0.91 ETH THEN o resumo de valores SHALL mostrar desconto 0.00 ETH e total 1.01 ETH

**Independent Test**: com "PDA10" aplicado ao carrinho de exemplo, remover o cupom e conferir desconto e total.

---

## Sources

- Pedido do usuário - a regra e os três cenários (CUPOM-01 a CUPOM-08)
- `CLAUDE.md`, Glossário - os termos cupom, resumo de valores e item
- `docs/CHALLENGE.md` §3, Carrinho - cupom inválido ou expirado; carrinho mantido após refresh
- `docs/contracts/rest.md` - `PUT` e `DELETE /cart/coupon`, `COUPON_INVALID`, `COUPON_EXPIRED`
