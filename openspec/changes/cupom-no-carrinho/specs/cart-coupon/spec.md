# Spec Delta

## Purpose

Permite ao colecionador aplicar um cupom ao carrinho e removê-lo, vendo sempre o resumo de valores que a API devolveu.

## ADDED Requirements

### Requirement: Aplicar um cupom ao carrinho

O carrinho SHALL permitir que o colecionador aplique 1 cupom. Depois da aplicação, o carrinho SHALL mostrar o subtotal, o desconto, a taxa de rede e o total devolvidos pela API, e MUST NOT calcular esses valores. Um cupom de 10% desconta 10% do subtotal, e a taxa de rede não recebe desconto.

#### Scenario: aplicar um cupom válido

- **GIVEN** um carrinho com 1 item de quantidade 2 e preço 0.50 ETH, taxa de rede de 0.01 ETH e nenhum cupom
- **AND** um cupom "PDA10" de 10%, dentro da validade
- **WHEN** o colecionador aplica o cupom "PDA10"
- **THEN** o resumo de valores mostra subtotal 1.00 ETH, desconto 0.10 ETH, taxa de rede 0.01 ETH e total 0.91 ETH

### Requirement: Cupom recusado não muda o carrinho

Quando a API recusa um cupom, o carrinho MUST NOT mudar o resumo de valores nem os itens. Se o motivo da recusa for cupom expirado, o carrinho SHALL avisar o colecionador de que o cupom está expirado.

#### Scenario: cupom expirado não muda o carrinho

- **GIVEN** um carrinho com 1 item de quantidade 2 e preço 0.50 ETH, taxa de rede de 0.01 ETH e total 1.01 ETH
- **AND** um cupom "VERAO25" que expirou em 01/03/2026
- **WHEN** o colecionador aplica o cupom "VERAO25"
- **THEN** o carrinho avisa que o cupom está expirado
- **AND** o resumo de valores continua com desconto 0.00 ETH e total 1.01 ETH
- **AND** o item continua no carrinho com quantidade 2

### Requirement: Remover o cupom do carrinho

O carrinho SHALL permitir que o colecionador remova o cupom aplicado. Depois da remoção, o carrinho SHALL mostrar o resumo de valores sem desconto devolvido pela API.

#### Scenario: remover o cupom devolve o total sem desconto

- **GIVEN** um carrinho com o cupom "PDA10" aplicado, subtotal 1.00 ETH, desconto 0.10 ETH e total 0.91 ETH
- **WHEN** o colecionador remove o cupom
- **THEN** o resumo de valores mostra desconto 0.00 ETH e total 1.01 ETH
