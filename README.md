# Desafio Front-End Attus

Este repositório reúne a resposta completa para a avaliação técnica de Front-End com Angular.

O material foi organizado de forma simples: a aplicação prática ficou dentro do projeto Angular e as respostas dos blocos teóricos ficaram separadas em arquivos Markdown. A ideia foi deixar a leitura mais direta e facilitar tanto a avaliação quanto a explicação da solução.

## O que foi desenvolvido

Na parte prática, a aplicação entrega uma tela de usuários com:

- listagem de usuários mockados
- busca por nome com debounce
- estados de carregamento, erro e lista vazia
- modal para cadastro e edição
- formulário reativo com validações básicas
- máscara para CPF e telefone
- testes cobrindo os fluxos principais

## Tecnologias utilizadas

- Angular standalone
- TypeScript
- RxJS
- Signals para estado local da aplicação prática
- Reactive Forms
- Vitest no ambiente de testes configurado pelo Angular

## Como executar o projeto

Na raiz do projeto, execute:

```bash
npm install
npm start
```

Depois disso, a aplicação ficará disponível em http://localhost:4200.

## Como gerar build

```bash
npm run build
```

## Como rodar os testes

```bash
npm test -- --watch=false
```

## Onde está cada parte da avaliação

- Item 1: [docs/01-typescript-e-qualidade.md](docs/01-typescript-e-qualidade.md)
- Item 2: [docs/02-angular-e-rxjs.md](docs/02-angular-e-rxjs.md)
- Item 3: [docs/03-gerenciamento-de-estado.md](docs/03-gerenciamento-de-estado.md)
- Item 4: [docs/04-desafio-pratico.md](docs/04-desafio-pratico.md)

## Estrutura do repositório

- [docs/](docs): respostas dos blocos teóricos e registro das decisões do desafio prático
- [src/](src): aplicação Angular
- [README.md](README.md): visão geral do projeto e instruções de execução

## Decisões principais

As principais escolhas deste projeto foram:

- manter a aplicação prática enxuta e focada no que o teste realmente pedia
- usar Signals no desafio prático para evitar complexidade desnecessária
- usar RxJS nos pontos em que ele realmente agrega valor, como busca reativa
- separar a parte teórica da parte prática para deixar o repositório mais organizado

## Observação final

O objetivo desta entrega foi priorizar clareza, organização e uma solução compatível com o escopo do teste, sem inflar a arquitetura além do necessário.

## Telas / prévia

Capturas da aplicação com os dados mockados do próprio projeto.

### Lista de usuários

![Lista de usuários](docs/desafio-frontend-attus-lista-usuarios.png)

### Modal de cadastro

![Modal de cadastro](docs/desafio-frontend-attus-modal-cadastro.png)
