# Diferenças: cupom no carrinho, em OpenSpec e em TLC

As duas ferramentas receberam a mesma regra e os mesmos 3 cenários ([`docs/semana-5/cenarios-cupom.md`](docs/semana-5/cenarios-cupom.md)), em pastas separadas, sem uma ver a saída da outra.

## OpenSpec (primeira ferramenta)

- **Acrescentou:** a divisão entre o que é do carrinho e o que é dependência de fora (contratos, API simulada, cotação e a tela `/cart`), com 11 tarefas e a regra "MUST NOT calcular esses valores".
- **Mudou nos cenários:** nada nos valores nem nos passos; traduziu as palavras-chave para GIVEN/WHEN/THEN e pôs um requisito com SHALL em cima de cada cenário.
- **Perguntou:** quem calcula o resumo de valores, já que "mexa só em `src/modules/cart/`" contradizia a regra de que os valores vêm da API; e o que acontece ao aplicar um segundo cupom.

## TLC (segunda ferramenta)

- **Acrescentou:** a tabela "Must never" (recusa muda valores, recusa muda itens, taxa de rede com desconto) e um id por critério (`CUPOM-01` a `CUPOM-08`).
- **Mudou nos cenários:** desmontou os 3 cenários em 8 critérios EARS e criou um "carrinho de exemplo" para não repetir os números.
- **Perguntou:** 11 coisas, registradas em `spec.md`. A que bloqueia o início: o carrinho básico entra nesta feature ou vem antes?

## Comparação

O TLC perguntou mais: 11 perguntas contra 2. As do OpenSpec vieram antes de ele escrever qualquer arquivo, e uma delas achou uma contradição no próprio pedido; as do TLC vieram com a spec pronta e cobriram mais casos (cupom que expira depois de aplicado, visitante, refresh, falha da API). Nenhuma das duas criou cenário novo. Quem foi mais longe do que foi pedido foi o OpenSpec, que gerou também design e tarefas, com nomes de arquivos e componentes que não estavam no pedido e um comportamento provisório para o segundo cupom; o TLC deu respostas recomendadas, mas marcou todas como não confirmadas e não as transformou em critério. A comparação não é perfeita: o prompt do TLC mandava registrar perguntas e parar no SPECIFY, e o do OpenSpec não. Neste projeto eu usaria o TLC para especificar, porque o enunciado deixa muitos casos sem resposta e a lista de perguntas mostra isso antes do código. Usaria o OpenSpec quando a mudança cruzasse contextos, porque foi ele que separou o que é tarefa do carrinho do que é dependência dos outros.

## Notas

- As perguntas do TLC continuam abertas de propósito: a atividade para no SPECIFY. Por isso o validador termina sem erro, mas com um aviso.
- No OpenSpec 2.4.2 o comando do slide S44, `/opsx:propose`, se chama `/openspec-propose`. O `openspec init` instala as skills para a máquina toda; para deixá-las só no projeto é preciso `--scope project`.
- As skills do OpenSpec não foram commitadas. Para validar basta `npx @fission-ai/openspec@latest validate cupom-no-carrinho`.
