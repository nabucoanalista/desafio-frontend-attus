# 02. Angular, Reatividade e RxJS

Neste bloco, o ponto principal é mostrar entendimento de fluxo reativo no Angular e decisões que ajudam a manter a interface previsível e performática. Aqui, mais do que conhecer API de biblioteca, o que importa é saber organizar o comportamento da tela de forma limpa.

## 1. Sobre Change Detection e OnPush

O Angular precisa decidir quando atualizar a tela. Isso acontece por meio do mecanismo de detecção de mudanças.

No modo padrão, chamado Default, o Angular verifica com mais frequência se algo mudou. Isso facilita em cenários simples, mas também pode gerar trabalho desnecessário quando a aplicação cresce.

Já o OnPush deixa esse processo mais controlado. Em vez de checar a tela o tempo todo, ele reage melhor a situações mais específicas, como:

1. mudança de referência em `@Input`
2. evento disparado na própria interface
3. emissão de observable consumido na tela
4. atualização de signal
5. chamada manual de APIs de detecção de mudança, quando necessário

Na prática, o OnPush ajuda a evitar renderizações desnecessárias. Eu gosto dele principalmente quando o componente já está mais organizado, com estado bem definido e fluxo de dados previsível.

## 2. Quando eu usaria OnPush

Eu usaria OnPush quando o componente:

1. recebe dados claros por input
2. depende de estado imutável ou reativo
3. tem responsabilidade bem definida
4. precisa de mais controle sobre atualização de tela

Em uma tela como a listagem de usuários, faz sentido pensar nisso porque a renderização depende de mudanças objetivas: carregamento, retorno da busca, abertura de modal e atualização da lista.

## 3. Problema de subscriptions aninhadas

Um erro comum em Angular com RxJS é cair em subscriptions dentro de subscriptions. Exemplo:

```ts
this.userService.getUser(id).subscribe((user) => {
	this.addressService.getAddress(user.addressId).subscribe((address) => {
		this.address = address;
	});
});
```

Esse formato funciona, mas traz alguns problemas:

1. piora a legibilidade
2. dificulta tratamento de erro
3. complica cancelamento
4. torna o fluxo mais difícil de manter

O melhor caminho é compor o fluxo com operadores do RxJS.

## 4. Refatoração do fluxo com RxJS

Uma versão melhor seria esta:

```ts
this.userService
	.getUser(id)
	.pipe(
		switchMap((user) => this.addressService.getAddress(user.addressId))
	)
	.subscribe((address) => {
		this.address = address;
	});
```

Aqui o fluxo fica mais linear. O `switchMap` entra justamente para trocar uma emissão por outra chamada assíncrona, sem criar um subscribe dentro do outro.

Além de ficar mais limpo, esse padrão ajuda quando existe necessidade de cancelamento, que é exatamente o caso de busca digitada pelo usuário.

## 5. Busca reativa com debounce, cancelamento e loading

No desafio prático, eu usei essa ideia na busca por nome da lista de usuários. O comportamento esperado era simples:

1. a pessoa digita no campo
2. a aplicação espera um pequeno intervalo
3. só então faz a busca
4. se a pessoa continuar digitando, a busca anterior perde relevância

Esse fluxo faz bastante sentido com RxJS. A composição fica parecida com isto:

```ts
this.searchControl.valueChanges
	.pipe(
		debounceTime(300),
		distinctUntilChanged(),
		tap(() => {
			this.loading.set(true);
			this.errorMessage.set('');
		}),
		switchMap((term) =>
			this.usersService.searchUsers(term).pipe(
				catchError(() => {
					this.errorMessage.set('Não foi possível buscar os usuários.');
					return of([]);
				})
			)
		)
	)
	.subscribe((users) => {
		this.users.set(users);
		this.loading.set(false);
	});
```

O papel de cada operador aqui é bem direto:

1. `debounceTime(300)` evita busca a cada tecla imediatamente
2. `distinctUntilChanged()` evita repetir busca com o mesmo valor
3. `tap()` prepara estado de loading e limpa erro
4. `switchMap()` cancela o fluxo anterior e usa só o termo mais recente
5. `catchError()` trata falha sem quebrar a tela

Esse é um caso em que RxJS realmente agrega valor. Não é uso por moda, e sim porque resolve bem um problema de interação assíncrona.

## 6. Sobre trackBy

Quando uma lista é renderizada no Angular, o framework precisa identificar o que mudou entre uma renderização e outra. Se isso não for feito com critério, ele pode recriar elementos desnecessariamente.

O `trackBy` existe para ajudar nisso. Ele diz ao Angular qual identificador usar para reconhecer cada item da lista.

Exemplo:

```ts
trackByUserId(index: number, user: User): number {
	return user.id;
}
```

Na prática, isso é útil porque:

1. evita recriação desnecessária de itens
2. melhora performance em listas maiores
3. preserva melhor estado visual de elementos renderizados

No Angular mais recente, com a sintaxe de controle nova, a ideia continua a mesma. No meu caso, a lista já foi montada rastreando por `user.id`, que é a referência natural do item.

## 7. Diferença prática entre Default e OnPush

De forma bem direta:

1. Default é mais automático e mais permissivo
2. OnPush exige um fluxo mais organizado, mas costuma ser mais eficiente

Eu vejo assim:

1. Default ajuda a começar rápido
2. OnPush ajuda quando o componente precisa de previsibilidade e melhor controle de renderização

Se o projeto é pequeno, o modo Default pode funcionar sem dor. Mas, conforme a aplicação cresce, OnPush costuma ser uma escolha melhor, desde que o estado esteja bem estruturado.

## 8. Como eu penso esse bloco no contexto do desafio

Para esse teste, eu seguiria uma linha objetiva:

1. usar RxJS onde ele realmente resolve problema de fluxo
2. evitar subscribe aninhado
3. tratar loading e erro de forma explícita
4. manter a atualização da lista previsível
5. usar identificação correta dos itens renderizados

Em resumo, a ideia não é complicar o Angular com técnica desnecessária. É usar reatividade e boas práticas para deixar a tela mais confiável, mais legível e mais eficiente.
