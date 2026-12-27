# Exigir nova confirmação quando a cotação muda: spec

**Bounded context (semana 5):** Pagamento e pedidos
**ADR relacionada:** [ADR-0001](adr/0001-exigir-nova-confirmacao-quando-cotacao-muda.md)
**Escala:** M

As marcas **[enunciado]**, **[suposição]** e **[não sabemos]** têm o mesmo sentido do `RESEARCH.md`. "README §3" é a seção 3 do enunciado, hoje em [`docs/CHALLENGE.md`](CHALLENGE.md).

## Contexto

O colecionador autenticado tem um NFT no carrinho, revisa o total e clica em confirmar, mas o que vale naquele instante já não é o que ele revisou. Nas palavras reconstruídas dele: "Eu revisei 1 ETH, cliquei em confirmar e a compra saiu por outro valor. Ninguém me avisou que tinha mudado." **[suposição]** Ou o NFT esgota, e ele só descobre na hora de pagar. No exemplo calculado, ele revisa 1.00 ETH e paga 1.20 ETH, 20% a mais **[suposição]**. **[não sabemos]** Com que frequência isso acontece.

## Decisão

Um pedido só pode ser enviado com a cotação que o colecionador revisou e aprovou. Se preço, disponibilidade, cupom ou taxas mudarem, a cotação fica desatualizada: o pedido não é enviado, os itens continuam no carrinho e o colecionador vê o que mudou. Para comprar, ele confirma a nova cotação.

## Fora de escopo

- Congelar preço ou reservar o NFT enquanto ele está no carrinho.
- Aceitar automaticamente mudanças pequenas ou favoráveis ao colecionador.
- Sugerir outro NFT no lugar do que esgotou.
- O que vem depois do envio: pagamento, pedido confirmado ou recusado, e recibo. Aqui o pedido só chega a "pendente".
- Cadastro, login, carteira e a tela completa do carrinho. Os cenários partem de um colecionador já autenticado e com o item já no carrinho.

## Critérios (EARS)

Vocabulário: o colecionador **confirma a cotação**; o checkout **envia o pedido**. "Pedido confirmado" é um estado que vem depois e está fora do escopo.

1. **Ubíqua:** O checkout deve enviar um pedido somente com os itens, as quantidades, os preços, o cupom e as taxas da cotação que o colecionador confirmou.
   - _RESEARCH.md:_ "Mudanças devem exigir nova confirmação do usuário" **[enunciado]**
   - _README §3, Pagamento e confirmação:_ "Revalidar preço, disponibilidade, cupom e taxas antes de confirmar a compra."
2. **Orientada a evento:** Quando o preço ou a disponibilidade de um item mudar com o checkout aberto, o checkout deve mostrar o valor revisado e o valor atual, sem que o colecionador recarregue a página.
   - _RESEARCH.md:_ "Seu preço ou disponibilidade muda durante a navegação." **[enunciado]**
   - _README §7, cenário, passo 3:_ "A interface informa a alteração e atualiza o resumo."
3. **Orientada a estado:** Enquanto a cotação estiver desatualizada, o checkout deve impedir o envio do pedido até que o colecionador confirme a nova cotação, tenha o valor subido ou caído.
   - _RESEARCH.md:_ "Preço que cai também conta: "Mudanças devem exigir nova confirmação do usuário" **[enunciado]**, sem separar subir de descer."
   - _README §7, cenário, passo 4:_ "O checkout impede a confirmação com uma cotação desatualizada."
4. **Feature opcional:** Onde houver cupom aplicado, o checkout deve tratar a cotação como desatualizada se o cupom tiver expirado depois da revisão.
   - _RESEARCH.md:_ "O que pode mudar: "preço, disponibilidade, cupom e taxas" **[enunciado]**."
   - _README §3, Pagamento e confirmação:_ "Revalidar preço, disponibilidade, cupom e taxas antes de confirmar a compra."
5. **Comportamento indesejado:** Se o colecionador confirmar uma cotação desatualizada, então o checkout não deve enviar o pedido, deve preservar os itens no carrinho e deve informar o que mudou.
   - _RESEARCH.md:_ "O dono do negócio pede "Preservar os itens em falhas" **[enunciado]**."
   - _README §3, Pagamento e confirmação:_ "Preservar os itens em falhas"

## Cenários (BDD)

Os valores são exemplos, não medições. A taxa de rede é de 0.01 ETH em todos.

```gherkin
# Erro: critérios 1, 3 e 5
Cenário: Preço sobe entre a revisão e a confirmação
Dado que o colecionador autenticado revisou uma cotação de 2 unidades de um NFT a 0.50 ETH, com total de 1.01 ETH
E que depois da revisão o preço unitário subiu para 0.60 ETH, sem que a tela tenha sido avisada
Quando ele confirma a cotação de 1.01 ETH
Então nenhum pedido é enviado
E as 2 unidades continuam no carrinho
E ele vê o total revisado de 1.01 ETH e o total atual de 1.21 ETH
E uma nova confirmação é exigida
```

```gherkin
# Caminho feliz, com queda de preço: critérios 1, 2 e 3
Cenário: Colecionador confirma a nova cotação depois de uma queda de preço
Dado que o colecionador autenticado revisou uma cotação de 2 unidades de um NFT a 0.50 ETH, com total de 1.01 ETH
E que o preço unitário caiu para 0.40 ETH com o checkout aberto
E que ele viu, sem recarregar a página, o total revisado de 1.01 ETH e o total atual de 0.81 ETH
Quando ele confirma a nova cotação de 0.81 ETH
Então um único pedido é enviado, com 2 unidades a 0.40 ETH e total de 0.81 ETH
```

```gherkin
# Limite: critérios 3 e 5
Cenário: NFT esgota antes da confirmação
Dado que o colecionador autenticado revisou uma cotação de 1 unidade de um NFT a 0.50 ETH, com disponibilidade 1
E que depois da revisão a disponibilidade caiu para 0, sem que a tela tenha sido avisada
Quando ele confirma essa cotação
Então nenhum pedido é enviado
E o NFT continua no carrinho, indicado como indisponível
E não é possível confirmar a cotação enquanto ela tiver o NFT indisponível
```

A última linha do cenário 3 é **[suposição]**, apoiada em "respeitando a disponibilidade por NFT e edição" (README §3, Carrinho).

## Como eu vou saber que funcionou

- Os 3 cenários viram 3 testes Playwright em `e2e/specs/` e passam em `npx playwright test`.
- O critério 4 (cupom) não aparece nos cenários: é verificado por teste unitário.
- Quem garante a regra no último instante é a API, não a tela: o contrato em [`docs/contracts/rest.md`](contracts/rest.md) já prevê a recusa de um pedido com cotação desatualizada (`409 QUOTE_STALE`).

## Linguagem ubíqua usada aqui

| Termo   | O que significa neste projeto                                                                                                                                         |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cotação | Os valores informados pela API que valem para fechar o pedido. Fica desatualizada quando preço, disponibilidade, cupom ou taxa muda, e então não pode ser confirmada. |
| Pedido  | A compra enviada pelo colecionador. Fica pendente e termina confirmado ou recusado, sem voltar atrás.                                                                 |
| Item    | No Carrinho, uma escolha em aberto, cujo preço acompanha o catálogo. Em Pagamento e pedidos, um registro fechado, com quantidade e preço congelados.                  |
