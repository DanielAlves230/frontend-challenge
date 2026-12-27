# Exigir nova confirmação quando a cotação muda — spec

**Bounded context (semana 5):** Pagamento e pedidos
**ADR relacionada:** [ADR-0001](adr/0001-exigir-nova-confirmacao-quando-cotacao-muda.md)
**Escala:** M

As marcas **[enunciado]**, **[suposição]** e **[não sabemos]** têm o mesmo sentido do RESEARCH.md.

## Contexto

O colecionador autenticado tem um NFT no carrinho, revisa o total e clica em confirmar, mas o que vale naquele instante já não é o que ele revisou. Nas palavras reconstruídas dele: "Eu revisei 1 ETH, cliquei em confirmar e a compra saiu por outro valor. Ninguém me avisou que tinha mudado." **[suposição]** Ou o NFT esgota, e ele só descobre na hora de pagar. No exemplo calculado, ele revisa 1.00 ETH e paga 1.20 ETH, 20% a mais **[suposição]**. **[não sabemos]** Com que frequência isso acontece.

## Decisão

Um pedido só pode ser confirmado com a cotação que o colecionador revisou e aprovou. Se preço, disponibilidade, cupom ou taxas mudarem, a cotação fica desatualizada: o pedido não é enviado, os itens continuam no carrinho e o colecionador vê o que mudou. Para comprar, ele confirma uma nova cotação. Se um NFT esgotou, ele precisa antes removê-lo do carrinho.

## Fora de escopo

- Congelar preço ou reservar o NFT enquanto ele está no carrinho.
- Aceitar automaticamente mudanças pequenas ou favoráveis ao colecionador.
- Mudar um pedido já confirmado ou recusado, ou o recibo dele.
- Sugerir outro NFT no lugar do que esgotou.

## Critérios (EARS)

1. **Ubíqua:** O sistema deve confirmar um pedido somente com os itens, as quantidades, os preços, o cupom e as taxas da cotação que o colecionador aprovou.
   - _Apoio:_ "O problema, portanto, não é só pagar mais, é a compra não corresponder ao que ele aprovou **[suposição]**."
2. **Orientada a evento:** Quando preço, disponibilidade, cupom ou taxas mudarem com o carrinho aberto, o sistema deve tratar a cotação como desatualizada e mostrar ao colecionador o que ele revisou e o que vale agora.
   - _Apoio:_ "O que pode mudar: "preço, disponibilidade, cupom e taxas" **[enunciado]**." e "Ninguém me avisou que tinha mudado." **[suposição]**
3. **Orientada a estado:** Enquanto a cotação estiver desatualizada, o sistema deve impedir o envio do pedido até que o colecionador confirme uma nova cotação, tenha o valor subido ou caído.
   - _Apoio:_ "Preço que cai também conta: "Mudanças devem exigir nova confirmação do usuário" **[enunciado]**, sem separar subir de descer."
4. **Feature opcional:** Onde houver cupom aplicado, o sistema deve mostrar o efeito dele no total da cotação antes da confirmação.
   - _Apoio:_ "O que pode mudar: "preço, disponibilidade, cupom e taxas" **[enunciado]**." Mostrar o efeito do cupom em separado é interpretação nossa **[suposição]**.
5. **Comportamento indesejado:** Se o colecionador confirmar uma cotação desatualizada, então o sistema não deve enviar o pedido, deve preservar os itens no carrinho e deve informar o que mudou.
   - _Apoio:_ "O dono do negócio pede "Preservar os itens em falhas" **[enunciado]**." e "compra confirmada por um valor que ele não aprovou, ou pedido de um NFT que não está mais disponível." **[suposição]**

## Cenários (BDD)

Os valores são exemplos, não medições.

```gherkin
# Erro: critérios 1, 3 e 5
Cenário: Preço sobe entre a revisão e a confirmação
Dado que o colecionador autenticado revisou uma cotação de 2 unidades de um NFT a 0.50 ETH, total de 1.00 ETH
E que depois da revisão o preço unitário subiu para 0.60 ETH
Quando ele confirma a cotação de 1.00 ETH
Então nenhum pedido é enviado
E as 2 unidades continuam no carrinho
E ele vê o total revisado de 1.00 ETH e o total atual de 1.20 ETH
E uma nova confirmação é exigida

# Caminho feliz, com queda de preço: critérios 1, 2 e 3
Cenário: Colecionador confirma a nova cotação depois de uma queda de preço
Dado que o colecionador autenticado revisou uma cotação de 2 unidades de um NFT a 0.50 ETH, total de 1.00 ETH
E que o preço unitário caiu para 0.40 ETH com o carrinho aberto
E que ele foi informado da mudança e viu a nova cotação de 0.80 ETH
Quando ele confirma a nova cotação
Então um pedido é enviado com 2 unidades a 0.40 ETH e total de 0.80 ETH

# Limite: critérios 3 e 5
Cenário: NFT esgota antes da confirmação
Dado que o colecionador autenticado revisou uma cotação com um NFT disponível
E que o NFT esgotou depois da revisão
Quando ele confirma essa cotação
Então nenhum pedido é enviado
E o NFT continua no carrinho, indicado como indisponível
E ele é informado de que precisa remover o NFT para continuar
```

## Como eu vou saber que funcionou

- Os 3 cenários viram testes automatizados na semana 8, e todos passam. O comando ainda não está definido.
- O critério 4 (cupom) não aparece nos cenários e precisa de uma verificação própria.

**Em aberto [não sabemos]:** se a API recusa sozinha um pedido com cotação desatualizada. Sem isso, uma mudança no instante entre a última verificação e o envio pode escapar. Confirmar antes de implementar.

## Linguagem ubíqua usada aqui

| Termo   | O que significa neste projeto                                                                                                                                         |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cotação | Os valores informados pela API que valem para fechar o pedido. Fica desatualizada quando preço, disponibilidade, cupom ou taxa muda, e então não pode ser confirmada. |
| Pedido  | A compra enviada pelo colecionador. Fica pendente e termina confirmado ou recusado, sem voltar atrás.                                                                 |
| Recibo  | A fotografia do pedido no momento da compra: itens, taxas e total. Não muda, mesmo que o catálogo mude.                                                               |
| Item    | No Carrinho, uma escolha em aberto, cujo preço acompanha o catálogo. Em Pagamento e pedidos, um registro fechado, com quantidade e preço congelados no recibo.        |
