# Review: Research, Plan e Implement

Problema: o preço ou a disponibilidade muda com o NFT no carrinho, e o checkout não pode aceitar uma cotação desatualizada (README §7; enunciado em [`docs/CHALLENGE.md`](docs/CHALLENGE.md)).

## Como as sessões rodaram

Três sessões separadas do Claude Code (`claude -p`), cada uma em contexto novo. Uma quarta sessão, a que organizou o trabalho, respondeu às perguntas do Research com base no enunciado e fez a revisão descrita aqui. Nenhum colecionador real foi entrevistado.

| Sessão    | O que recebeu                                                              | O que devolveu                                                 |
| --------- | -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Research  | O domínio, 5 trechos do enunciado e o template                             | 6 blocos de perguntas e, depois das respostas, o `RESEARCH.md` |
| Plan      | O conteúdo do `RESEARCH.md`, o nome do contexto, 4 termos e os 2 templates | A ADR e a spec, com 5 EARS e 3 cenários                        |
| Implement | A ADR e a spec revisadas, dentro do código que o repositório já tinha      | Ver "Implement"                                                |

A saída original do Plan está no commit "add research, ADR and lean spec as returned by the agent sessions", e a revisão no commit seguinte. O diff entre os dois mostra tudo o que mudou.

## O que pedi ao Plan

Uma ADR e uma spec enxuta de escala M, só com o que estava no `RESEARCH.md`, sem código, com os 5 padrões EARS, 3 cenários (pelo menos 1 de erro ou limite) e, ao lado de cada critério, a frase do Research que o sustenta.

## O que rejeitei ou reescrevi nos EARS

| #   | O que o agente devolveu                                              | O que ficou                                                                    | Por quê                                                                                                                                                               |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | "O sistema deve **confirmar** um pedido somente com..."              | "O checkout deve **enviar** um pedido somente com..."                          | "Pedido confirmado" já é um estado no enunciado. Usar a mesma palavra para o clique misturava os dois. O apoio era uma suposição; troquei por uma frase do enunciado. |
| 2   | Preço, disponibilidade, cupom ou taxas mudam "com o carrinho aberto" | Só preço ou disponibilidade, com o checkout aberto, sem recarregar             | O enunciado só fala em aviso durante a navegação para preço e disponibilidade. Cupom e taxa são revalidados antes de confirmar, o que está no critério 1.             |
| 3   | Impedir o envio enquanto a cotação estiver desatualizada             | Igual, só com o vocabulário ajustado                                           | A origem era clara.                                                                                                                                                   |
| 4   | Mostrar o efeito do cupom no total                                   | **Rejeitado.** Virou: cupom que expira depois da revisão desatualiza a cotação | O próprio agente avisou que era o apoio mais fraco. O Research diz que o cupom pode mudar, não que o efeito dele deva aparecer.                                       |
| 5   | Não enviar, preservar os itens e informar o que mudou                | Igual, sem o apoio que era suposição                                           | A frase "Preservar os itens em falhas" já basta.                                                                                                                      |

Também anotei em cada critério a seção do README de origem, que o Plan não tinha como saber.

## O que rejeitei ou reescrevi nos cenários BDD

- **Totais sem taxa de rede.** Os 3 cenários somavam só os itens (1.00 ETH). O total do enunciado inclui a taxa, então entrou uma taxa de 0.01 ETH: 1.01, 1.21 e 0.81 ETH.
- **Cenário 1:** faltava dizer que a tela não foi avisada da mudança. Sem isso ele repetia o cenário 2 e não testava a recusa no clique.
- **Cenário 3 sem números.** Ganhou quantidade 1, preço 0.50 ETH e disponibilidade de 1 para 0.
- **"Precisa remover o NFT para continuar"** foi rejeitado: o Research não diz isso. Ficou "não é possível confirmar a cotação enquanto ela tiver o NFT indisponível", marcado como suposição.
- **Fora de escopo:** acrescentei login, carteira, pagamento, recibo e a tela completa do carrinho, para o Implement não montar o desafio inteiro.
- **Pergunta em aberto do Plan** (a API recusa sozinha uma cotação desatualizada?): respondida pelo contrato do repositório, que prevê `409 QUOTE_STALE`.

## Implement

A sessão recebeu só a ADR e a spec revisadas e não fez nenhuma pergunta. O que ela construiu:

- **API simulada:** `POST /quotes` e `POST /orders`. É a API que recusa a cotação desatualizada (`409 QUOTE_STALE`), então a regra vale mesmo quando a tela não foi avisada.
- **Tela `/checkout`:** total revisado, total atual, lista do que mudou e o botão "Confirm new quote", bloqueado quando há NFT indisponível.
- **Testes:** os 3 cenários em [`e2e/specs/09-quote-reconfirmation.spec.ts`](e2e/specs/09-quote-reconfirmation.spec.ts), em desktop e mobile, e testes unitários da regra, incluindo o critério 4 (cupom).

Não mudei o código que ela devolveu. O que vale saber ao ler:

- `POST /orders` recebe só a cotação. Carteira, rede e dados do colecionador ficaram fora do escopo da spec.
- Qualquer mudança de disponibilidade pede nova confirmação, até de 10 para 9 com 2 no carrinho. É o que o critério 3 diz ao pé da letra; se incomodar, a mudança é na spec, não no código.
- Como não há login no projeto, os cenários `checkout` e `checkout-last-unit` partem de uma sessão pronta. O README explica como abrir a tela à mão.
- A spec não testa um clique repetido. A chave de idempotência existe no código, mas isso é outro problema do desafio.

## O que o material dizia e eu encontrei diferente

- O enunciado não está mais no `README.md`. Ele foi movido, idêntico, para `docs/CHALLENGE.md`. "README §N" nos documentos aponta para esse texto.
- A atividade diz que ainda não existe código. O `main` atual já tem catálogo, API simulada e testes, então os contextos apontam para pastas que existem (`src/modules/cart/` e `src/modules/checkout/`).
- Já existia uma ADR 0001 no repositório. Mantive o número que a atividade pede; o slug diferencia as duas.
- `docs/DOMINIOS.md`, do repositório, separa a Cotação em um contexto próprio (`pricing`). O `GLOSSARIO.md` a deixa em Pagamento e pedidos, porque é ali que ela decide alguma coisa. O código seguiu a divisão do repositório.
