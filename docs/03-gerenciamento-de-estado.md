# 03. Gerenciamento de Estado

Neste bloco, a proposta é mostrar que eu entendo quando vale usar uma solução mais simples de estado e quando faz sentido subir o nível de organização. Nem todo problema precisa da mesma ferramenta, então a escolha aqui depende muito do tamanho da tela, da complexidade do fluxo e do quanto esse estado precisa ser compartilhado.

## 1. Quando eu usaria Signals

Signals fazem bastante sentido quando o estado está mais próximo da própria tela e não exige uma arquitetura grande por trás.

Eu gosto de Signals principalmente quando:

1. o estado é local ou de média complexidade
2. a leitura precisa ser direta
3. a atualização da interface precisa ser simples de acompanhar
4. o custo de uma solução mais robusta não se justifica

No desafio prático, foi exatamente essa lógica que eu segui. Como a aplicação é pequena e o fluxo principal é listar, buscar, criar e editar usuários, Signals resolvem bem sem inflar a estrutura.

## 2. Exemplo simples de carrinho com Signals

Um exemplo bom para esse caso é um carrinho. A ideia é guardar os itens e deixar o total reagir automaticamente sempre que algo mudar.

```ts
import { Component, computed, signal } from '@angular/core';

interface ItemCarrinho {
	id: number;
	nome: string;
	preco: number;
	quantidade: number;
}

@Component({
	selector: 'app-carrinho',
	template: ''
})
export class CarrinhoComponent {
	readonly itens = signal<ItemCarrinho[]>([]);

	readonly total = computed(() =>
		this.itens().reduce((acumulado, item) => {
			return acumulado + item.preco * item.quantidade;
		}, 0)
	);

	adicionarItem(novoItem: ItemCarrinho): void {
		this.itens.update((itensAtuais) => [...itensAtuais, novoItem]);
	}

	removerItem(id: number): void {
		this.itens.update((itensAtuais) => itensAtuais.filter((item) => item.id !== id));
	}

	atualizarQuantidade(id: number, quantidade: number): void {
		this.itens.update((itensAtuais) =>
			itensAtuais.map((item) =>
				item.id === id ? { ...item, quantidade } : item
			)
		);
	}
}
```

## 3. Por que esse exemplo com Signals funciona bem

Esse tipo de solução funciona bem porque:

1. o estado fica explícito
2. a atualização é fácil de ler
3. o total é derivado automaticamente com `computed`
4. não existe necessidade de criar actions, reducers e effects para um fluxo pequeno

Ou seja, é uma abordagem enxuta, mas ainda organizada.

## 4. Quando eu usaria NgRx

NgRx passa a fazer mais sentido quando o projeto tem mais complexidade de estado e precisa de um fluxo mais formal.

Eu consideraria NgRx em cenários como:

1. várias telas consumindo o mesmo estado
2. regras mais complexas de atualização
3. necessidade de rastrear ações de forma explícita
4. integração assíncrona mais frequente e estruturada
5. projeto maior, com times maiores e necessidade de padronização

Em resumo, NgRx custa mais para montar, mas entrega uma organização muito útil quando o tamanho do problema realmente pede isso.

## 5. Estrutura de uma feature de tarefas com NgRx

Para a feature de To-do pedida no teste, eu pensaria em uma estrutura parecida com esta:

1. actions para descrever o que aconteceu
2. reducer para atualizar o estado
3. selectors para ler esse estado de forma reaproveitável
4. effect para lidar com chamadas assíncronas

Um modelo simples poderia ser este:

```ts
export interface Todo {
	id: number;
	titulo: string;
	concluida: boolean;
}

export interface TodoState {
	itens: Todo[];
	loading: boolean;
	error: string | null;
}
```

## 6. Exemplo de actions

```ts
import { createAction, props } from '@ngrx/store';

export const carregarTodos = createAction('[Todo] Carregar todos');

export const carregarTodosSucesso = createAction(
	'[Todo] Carregar todos sucesso',
	props<{ itens: Todo[] }>()
);

export const carregarTodosFalha = createAction(
	'[Todo] Carregar todos falha',
	props<{ erro: string }>()
);

export const adicionarTodo = createAction(
	'[Todo] Adicionar todo',
	props<{ titulo: string }>()
);
```

## 7. Exemplo de reducer

```ts
import { createReducer, on } from '@ngrx/store';

const initialState: TodoState = {
	itens: [],
	loading: false,
	error: null
};

export const todoReducer = createReducer(
	initialState,
	on(carregarTodos, (state) => ({
		...state,
		loading: true,
		error: null
	})),
	on(carregarTodosSucesso, (state, { itens }) => ({
		...state,
		itens,
		loading: false
	})),
	on(carregarTodosFalha, (state, { erro }) => ({
		...state,
		loading: false,
		error: erro
	}))
);
```

## 8. Exemplo de selectors

```ts
import { createFeatureSelector, createSelector } from '@ngrx/store';

export const selectTodoState = createFeatureSelector<TodoState>('todo');

export const selectTodos = createSelector(
	selectTodoState,
	(state) => state.itens
);

export const selectTodoLoading = createSelector(
	selectTodoState,
	(state) => state.loading
);

export const selectTodosConcluidos = createSelector(
	selectTodoState,
	(state) => state.itens.filter((item) => item.concluida)
);
```

## 9. Exemplo de effect

```ts
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable, inject } from '@angular/core';
import { catchError, map, of, switchMap } from 'rxjs';

@Injectable()
export class TodoEffects {
	private readonly actions$ = inject(Actions);
	private readonly todoService = inject(TodoService);

	carregarTodos$ = createEffect(() =>
		this.actions$.pipe(
			ofType(carregarTodos),
			switchMap(() =>
				this.todoService.listar().pipe(
					map((itens) => carregarTodosSucesso({ itens })),
					catchError(() => of(carregarTodosFalha({ erro: 'Não foi possível carregar.' })))
				)
			)
		)
	);
}
```

## 10. Diferença prática entre Signals e NgRx

De forma bem direta, eu resumiria assim:

1. Signals são mais leves e mais diretos
2. NgRx é mais estruturado e mais verboso

Signals funcionam muito bem quando a tela é pequena ou média e o estado não precisa circular demais.

NgRx funciona melhor quando o projeto exige previsibilidade maior, compartilhamento mais amplo de estado e um padrão mais formal para crescimento.

## 11. Como eu aplicaria isso no desafio

No contexto deste teste, minha decisão seria esta:

1. usar Signals na aplicação prática
2. responder a parte de NgRx na documentação com a estrutura pedida

Essa escolha me parece a mais equilibrada porque mantém a aplicação prática limpa, sem exagero arquitetural, e ao mesmo tempo mostra entendimento de uma solução mais robusta quando o cenário exige.

Em resumo, o que eu tento evitar é usar uma ferramenta pesada só para dizer que usei. Para mim, gerenciamento de estado bom não é o mais sofisticado, e sim o mais adequado para o tamanho do problema.
