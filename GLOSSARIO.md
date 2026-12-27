# Glossário: Marketplace de NFTs (Desafio Frontend)

> Fonte: o enunciado do desafio. Ele era o `README.md` do repositório até o commit `fea4e7c` e hoje está,
> sem nenhuma mudança, em [`docs/CHALLENGE.md`](docs/CHALLENGE.md). Aqui, "README §3" quer dizer a seção 3 desse texto.

## Contexto 1: Carrinho (`src/modules/cart/`)

O que o colecionador separou para comprar. Tudo aqui ainda pode mudar.

- **Cupom**: código que o colecionador aplica ao carrinho ou remove dele e que gera desconto. Pode ser recusado por ser inválido ou por estar expirado.
  Fonte: "Aplicar e remover cupom, com tratamento de código inválido ou expirado." (README §3, Carrinho)
- **Resumo de valores**: os quatro números que o carrinho mostra: subtotal, desconto, taxa de rede e total. O carrinho não inventa esses números: eles têm de bater com a resposta da API.
  Fonte: "Exibir subtotal, desconto, taxa de rede e total coerentes com a resposta da API." (README §3, Carrinho)
- **Disponibilidade**: quantas unidades de uma edição de um NFT ainda podem ser compradas. Limita a quantidade de cada item e pode mudar com o carrinho aberto.
  Fonte: "Adicionar, alterar e remover itens, respeitando a disponibilidade por NFT e edição." (README §3, Carrinho)

## Contexto 2: Pagamento e pedidos (`src/modules/checkout/`)

O momento em que a intenção vira compra. O que foi confirmado aqui não muda mais.

- **Cotação**: os valores informados pela API que valem para fechar o pedido. Fica desatualizada quando preço, disponibilidade, cupom ou taxa muda, e uma cotação desatualizada não pode ser confirmada.
  Fonte: "A cotação da API é a referência para finalizar o pedido." (README §3, Carrinho) e "O checkout impede a confirmação com uma cotação desatualizada." (README §7)
- **Pedido**: a compra enviada pelo colecionador. Fica pendente e termina confirmado ou recusado, sem voltar atrás.
  Fonte: "Representar pedido pendente, confirmado e recusado" (README §3, Pagamento e confirmação) e "Pedidos confirmados ou recusados são terminais." (README §7)
- **Recibo**: a fotografia do pedido no momento da compra: itens, taxas e total. Não muda, mesmo que o catálogo mude depois.
  Fonte: "O recibo deve reproduzir o snapshot do pedido. Alterações posteriores no catálogo não podem modificar seus valores." (README §3, Pagamento e confirmação)

## Palavra que muda de sentido

- **Item**: no Carrinho é uma escolha em aberto: a quantidade pode ser alterada, o item pode ser removido e o preço acompanha o catálogo. Em Pagamento e pedidos é um registro fechado: o que foi comprado, com quantidade e preço congelados no recibo.
  Fonte: "Adicionar, alterar e remover itens" (README §3, Carrinho) contra "Resultado, identificação da transação, itens, taxas e total" (README §3, tela Confirmação de pedido).
  Onde os dois se encontram: "após confirmação, remover do carrinho apenas os itens e quantidades comprados" (README §3, Pagamento e confirmação).

## Núcleo do meu projeto

Pagamento e pedidos. É nele que um erro custa dinheiro ao colecionador: confirmar um valor que ele não viu ou comprar duas vezes. O enunciado trata "compra confirmada sem resposta da simulação" como eliminatória (README §11).
