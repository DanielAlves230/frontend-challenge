# Cenários escritos antes das ferramentas: cupom no carrinho

Escritos antes de abrir o OpenSpec e o TLC, só com o enunciado (`docs/CHALLENGE.md`) e o `GLOSSARIO.md`.
Contexto: Carrinho (`src/modules/cart/`). Os números são exemplos meus; o enunciado define a regra, não os valores.

**Regra:** o colecionador pode aplicar 1 cupom ao carrinho e removê-lo; um cupom de 10% desconta 10% do subtotal, a taxa de rede não recebe desconto, e um cupom recusado não muda o resumo de valores nem os itens.

```gherkin
Cenário: aplicar um cupom válido
  Dado um carrinho com 1 item de quantidade 2 e preço 0.50 ETH, taxa de rede de 0.01 ETH e nenhum cupom
  E um cupom "PDA10" de 10%, dentro da validade
  Quando o colecionador aplica o cupom "PDA10"
  Então o resumo de valores mostra subtotal 1.00 ETH, desconto 0.10 ETH, taxa de rede 0.01 ETH e total 0.91 ETH
```

```gherkin
Cenário: cupom expirado não muda o carrinho
  Dado um carrinho com 1 item de quantidade 2 e preço 0.50 ETH, taxa de rede de 0.01 ETH e total 1.01 ETH
  E um cupom "VERAO25" que expirou em 01/03/2026
  Quando o colecionador aplica o cupom "VERAO25"
  Então o carrinho avisa que o cupom está expirado
  E o resumo de valores continua com desconto 0.00 ETH e total 1.01 ETH
  E o item continua no carrinho com quantidade 2
```

```gherkin
Cenário: remover o cupom devolve o total sem desconto
  Dado um carrinho com o cupom "PDA10" aplicado, subtotal 1.00 ETH, desconto 0.10 ETH e total 0.91 ETH
  Quando o colecionador remove o cupom
  Então o resumo de valores mostra desconto 0.00 ETH e total 1.01 ETH
```

| Cenário         | De onde vem no enunciado                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Cupom válido    | "Aplicar e remover cupom" e "Exibir subtotal, desconto, taxa de rede e total coerentes com a resposta da API" (§3, Carrinho) |
| Cupom expirado  | "com tratamento de código inválido ou expirado" (§3, Carrinho)                                                               |
| Remover o cupom | "Aplicar e remover cupom" (§3, Carrinho)                                                                                     |
