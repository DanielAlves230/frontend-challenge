# RESEARCH — A compra muda entre o carrinho e a confirmação

> **Como ler as marcas**
>
> - Texto entre aspas com **[enunciado]**: citação do enunciado, que faz o papel do dono do negócio.
> - **[suposição]**: interpretação, reconstrução ou exemplo nosso, sem confirmação.
> - **[não sabemos]**: lacuna em aberto.
>
> Nenhuma pessoa real foi entrevistada.

## Quem sente a dor

O colecionador autenticado que está comprando em um marketplace de NFTs (itens digitais
colecionáveis) e já tem pelo menos um NFT no carrinho. Ele está autenticado porque o
checkout "exige autenticação" **[enunciado, seção 3, Conta e sessão]**.

**[não sabemos]** Se é a primeira compra dele ou se compra com frequência. O enunciado não
descreve um perfil mais específico.

## Em que momento ela aparece

Entre colocar o NFT no carrinho e confirmar a compra:

1. "Um NFT está no carrinho." **[enunciado]**
2. "Seu preço ou disponibilidade muda durante a navegação." **[enunciado]** Isso pode
   acontecer também "enquanto o carrinho estiver aberto" **[enunciado]**.
3. O colecionador revisa o total e clica em confirmar, mas o que vale naquele instante já
   não é o que ele revisou.

O passo 3 é o ponto mais grave **[suposição]**: é ali que ele se compromete com a compra.

O que pode mudar: "preço, disponibilidade, cupom e taxas" **[enunciado]**.

Preço que cai também conta: "Mudanças devem exigir nova confirmação do usuário"
**[enunciado]**, sem separar subir de descer. O problema, portanto, não é só pagar mais, é
a compra não corresponder ao que ele aprovou **[suposição]**.

**[não sabemos]** Quanto tempo costuma passar entre o carrinho e a confirmação.

## O que essa pessoa diria, com as próprias palavras

**[suposição]** As duas falas são reconstruções, não citações.

Quando o valor muda:

> "Eu revisei 1 ETH, cliquei em confirmar e a compra saiu por outro valor. Ninguém me
> avisou que tinha mudado."

Quando o NFT esgota:

> "O NFT estava no meu carrinho, eu ia pagar, e só aí descobri que não tinha mais."

## O que isso custa hoje

O enunciado não traz nenhum número medido.

- **Dinheiro [suposição: exemplo calculado, não medido]:** o preço unitário sobe depois da
  revisão e antes da confirmação.

  |                        | Preço unitário | Quantidade | Total                     |
  | ---------------------- | -------------- | ---------- | ------------------------- |
  | O que ele revisou      | 0.50 ETH       | 2          | 1.00 ETH                  |
  | O que ele paga         | 0.60 ETH       | 2          | 1.20 ETH                  |
  | Diferença não aprovada | 0.10 ETH       | 2          | **0.20 ETH (20% a mais)** |

- **Erro [suposição]:** compra confirmada por um valor que ele não aprovou, ou pedido de um
  NFT que não está mais disponível.
- **Tempo [suposição]:** ele precisa revisar e refazer a compra. Se perder os itens do
  carrinho quando ela falha, refaz tudo. O dono do negócio pede "Preservar os itens em
  falhas" **[enunciado]**. **[não sabemos]** Quantos minutos isso leva.
- **Frequência: [não sabemos]**

## O que já foi tentado (se algo foi)

Nada registrado no enunciado. **[não sabemos]** Como o colecionador contorna o problema hoje.

## Ligação com a semana 5

Bounded context: **Pagamento e pedidos**.

A mudança pode chegar com o carrinho ainda aberto, mas a dor é sentida na hora de confirmar.

---

## Checklist de saída da sessão de Research

- [x] Não tem nenhuma palavra de solução técnica neste arquivo (nome de lib, de tabela, de
      endpoint). Se tiver, apague — isso é trabalho da sessão de Plan.
- [ ] Uma pessoa que não conhece o seu projeto consegue ler isto e entender o problema.
      _(Pendente: falta alguém de fora ler.)_
- [ ] Você conseguiria mostrar este arquivo pra pessoa que sente a dor e ela diria "é
      isso mesmo" — não "não é bem assim".
      _(Pendente: nenhum colecionador real foi ouvido.)_
