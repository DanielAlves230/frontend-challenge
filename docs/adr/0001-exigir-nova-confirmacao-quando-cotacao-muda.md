# ADR-0001: Exigir nova confirmação quando a cotação muda

## Status

Aceita

## Contexto

O colecionador revisa o total do carrinho e confirma, mas o que vale naquele instante já pode não ser o que ele revisou. Podem mudar "preço, disponibilidade, cupom e taxas" **[enunciado]**. O resultado é uma compra por um valor que ele não aprovou, ou o pedido de um NFT que não está mais disponível **[suposição]**.

Duas restrições vêm do dono do negócio: "Mudanças devem exigir nova confirmação do usuário" e "Preservar os itens em falhas" **[enunciado]**. A decisão precisa vir antes do envio do pedido, porque um pedido confirmado ou recusado não volta atrás.

## Decisão

Um pedido só pode ser enviado com a cotação que o colecionador revisou e aprovou. Se ela estiver desatualizada, o pedido não é enviado, os itens continuam no carrinho e o colecionador vê o que mudou. Para comprar, ele precisa confirmar uma nova cotação. A regra vale para qualquer mudança, inclusive queda de preço.

## Alternativas consideradas

- **Avisar da mudança e seguir com a compra:** descartada porque o aviso não substitui a nova confirmação que o enunciado exige.
- **Congelar o preço quando o NFT entra no carrinho:** descartada porque, no Carrinho, o preço do item acompanha o catálogo. Também não resolveria mudança de disponibilidade, cupom ou taxas.

## Consequências

**Positivas:**

- O colecionador não paga um valor que não aprovou.
- Uma falha na confirmação não o obriga a montar o carrinho de novo.
- O recibo registra os mesmos valores que ele aprovou.

**Negativas / trade-offs:**

- Há um passo a mais na compra, mesmo quando a mudança favorece o colecionador.
- Se os valores mudarem várias vezes seguidas, ele terá de confirmar várias vezes. **[não sabemos]** Com que frequência isso acontece.
- Ficamos impedidos de aceitar pequenas variações automaticamente. Permitir isso exigiria uma nova ADR.

> Numeração: a atividade pede `0001`, e o repositório já tinha uma ADR 0001 de outro assunto. O slug diferencia as duas.

Critérios e cenários: [spec](../exigir-nova-confirmacao-quando-cotacao-muda-spec.md)
