# 04. Desafio Prático

Neste bloco, a ideia é registrar como a aplicação foi pensada, quais decisões foram tomadas e por que o escopo foi mantido enxuto. Como o teste pedia uma solução funcional em Angular, o objetivo aqui não foi inventar complexidade, e sim entregar uma aplicação pequena, organizada e fácil de explicar.

## 1. Visão geral da aplicação

A aplicação desenvolvida é uma interface de usuários com foco em quatro ações principais:

1. listar usuários mockados
2. buscar por nome com debounce
3. cadastrar novo usuário
4. editar um usuário existente

Tudo foi concentrado em uma tela principal, justamente para manter o fluxo simples. A proposta foi evitar múltiplas páginas, backend real ou camadas desnecessárias para um desafio que pedia algo menor e objetivo.

## 2. Decisão de arquitetura

A aplicação foi montada com Angular standalone e estado local com Signals.

Essa escolha foi intencional por alguns motivos:

1. o desafio prático é pequeno e não precisava de uma estrutura mais pesada
2. Signals deixam o estado da tela mais simples de entender
3. a aplicação fica mais direta para manter e explicar em entrevista
4. a parte de NgRx pôde ser respondida separadamente na documentação, sem forçar complexidade na app prática

Na prática, a tela principal concentra o estado de listagem, loading, erro, busca, modal e envio do formulário. Para esse tamanho de app, isso funcionou bem sem deixar o código desorganizado.

## 3. Organização da solução

A estrutura foi mantida simples e funcional:

1. um modelo de usuário para definir os tipos usados pela aplicação
2. um serviço local com dados mockados e operações básicas
3. um componente principal controlando a tela
4. um modal único para criação e edição

O foco foi reaproveitar o que fazia sentido e evitar fragmentar demais a solução em muitos arquivos só por formalidade.

## 4. Dados mockados

Os dados foram mantidos em um serviço local em memória. Essa decisão foi tomada porque o enunciado aceitava dados mockados e o objetivo principal era provar domínio do Angular, do formulário, do fluxo reativo e da organização da interface.

Esse serviço simula operações de:

1. listagem
2. busca por nome
3. criação de usuário
4. edição de usuário

Além disso, foi usado um pequeno `delay` com RxJS para dar comportamento parecido com chamada assíncrona. Isso ajudou a trabalhar loading, debounce e atualização de tela sem depender de backend real.

## 5. Busca por nome

A busca foi implementada com `FormControl` e RxJS. A ideia foi deixar o comportamento próximo do uso real da interface.

O fluxo ficou assim:

1. a pessoa digita no campo
2. a aplicação espera 300 ms
3. se o valor mudou de verdade, dispara a busca
4. a lista é atualizada com o resultado mais recente

Essa parte foi feita com `debounceTime`, `distinctUntilChanged`, `switchMap`, `tap` e `catchError`.

O uso desses operadores fez sentido porque a busca é justamente um caso clássico de fluxo assíncrono reativo.

## 6. Modal e formulário

Para criação e edição, eu optei por um único modal com formulário reativo. Isso evita duplicação de estrutura e deixa a manutenção mais simples.

O formulário trabalha com estes campos:

1. nome
2. e-mail
3. CPF
4. telefone
5. tipo de telefone

As validações foram mantidas objetivas:

1. campos obrigatórios
2. validação de e-mail
3. botão de salvar desabilitado quando o formulário está inválido

Também foram incluídas máscaras de CPF e telefone para melhorar consistência visual e experiência de uso.

## 7. Experiência da tela

Mesmo sendo um desafio pequeno, a interface foi pensada para ficar clara no uso.

Foram considerados estes pontos:

1. loading durante carregamento e busca
2. mensagem de erro quando necessário
3. estado vazio quando nenhum usuário é encontrado
4. cards de leitura simples
5. modal único para manter o fluxo direto
6. responsividade para uso em telas menores

O objetivo não foi fazer uma UI extravagante, e sim uma interface limpa e coerente com o tamanho do projeto.

## 8. Estratégia de testes

Os testes foram escritos pensando no comportamento principal da aplicação, e não em detalhes internos sem valor real.

Os cenários cobertos foram:

1. renderização inicial da lista
2. filtro por nome
3. validação de formulário
4. criação de usuário
5. edição de usuário

Essa abordagem faz sentido porque protege exatamente os fluxos mais importantes da tela.

## 9. O que eu quis evitar

Durante a construção, eu procurei evitar alguns excessos que, para esse contexto, mais atrapalhariam do que ajudariam:

1. criar muitas camadas sem necessidade
2. usar NgRx na aplicação prática só para mostrar ferramenta
3. dividir a interface em componentes demais sem ganho real
4. adicionar dependências que não eram necessárias
5. transformar o desafio em algo maior do que o pedido

Para mim, o risco aqui seria exagerar na solução. Por isso, a linha adotada foi de simplicidade com organização.

## 10. Melhorias possíveis

Se a aplicação fosse evoluir além do escopo do teste, alguns próximos passos naturais poderiam ser:

1. separar card e modal em componentes próprios
2. adicionar validações mais completas para CPF e telefone
3. ligar a interface a uma API real
4. adicionar paginação ou ordenação
5. ampliar a cobertura de testes

Mas, para o objetivo da avaliação, eu considerei mais importante entregar o núcleo bem resolvido do que expandir funcionalidade sem necessidade.

## 11. Resumo da decisão tomada

O caminho escolhido foi construir uma aplicação pequena, funcional e fácil de defender.

Em resumo:

1. Angular standalone
2. Signals para estado local
3. dados mockados em serviço local
4. busca reativa com RxJS
5. modal único para criar e editar
6. formulário reativo com validações básicas
7. testes cobrindo os fluxos principais

Essa combinação me pareceu a mais adequada para o desafio porque entrega clareza, funcionalidade e boa organização sem cair em excesso arquitetural.
