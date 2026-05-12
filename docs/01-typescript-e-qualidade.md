# 01. TypeScript e Qualidade de Código

Neste primeiro bloco, a proposta é mostrar organização, legibilidade e uso correto de tipagem no TypeScript. A ideia não é só "fazer funcionar", mas deixar o código mais claro, previsível e fácil de manter.

## 1. O que eu corrigiria no código original

Pelo enunciado, o trecho inicial foi pensado para representar um código com alguns problemas comuns do dia a dia. Os principais pontos que eu atacaria seriam estes:

1. uso excessivo de `any`, o que tira boa parte da proteção que o TypeScript oferece
2. mistura de responsabilidades dentro da mesma função ou classe
3. repetição de lógica que poderia estar isolada em funções menores
4. nomes pouco descritivos, que dificultam leitura e manutenção
5. ausência de retorno bem tipado, o que abre espaço para erro silencioso

Em uma refatoração desse tipo, meu foco seria deixar o código mais simples de entender, reduzir repetição e aproveitar melhor a tipagem para evitar comportamento inesperado.

## 2. Exemplo de refatoração

Um cenário comum é receber uma lista de usuários e transformar esses dados para exibição. Abaixo está um exemplo de como eu evitaria uma abordagem muito solta e passaria para uma versão mais organizada.

### Exemplo ruim

```ts
function processar(lista: any[]) {
	const resultado: any[] = [];

	for (let i = 0; i < lista.length; i++) {
		const item = lista[i];

		if (item && item.ativo) {
			resultado.push({
				nome: item.nome,
				email: item.email,
				status: 'Ativo'
			});
		}
	}

	return resultado;
}
```

### Versão refatorada

```ts
interface Usuario {
	id: number;
	nome: string;
	email: string;
	ativo: boolean;
}

interface UsuarioListagem {
	nome: string;
	email: string;
	status: 'Ativo' | 'Inativo';
}

function mapearUsuarioParaListagem(usuario: Usuario): UsuarioListagem {
	return {
		nome: usuario.nome,
		email: usuario.email,
		status: usuario.ativo ? 'Ativo' : 'Inativo'
	};
}

function listarUsuariosAtivos(usuarios: Usuario[]): UsuarioListagem[] {
	return usuarios
		.filter((usuario) => usuario.ativo)
		.map(mapearUsuarioParaListagem);
}
```

## 3. O que melhorou com a refatoração

As melhorias principais foram estas:

1. os dados passaram a ter contrato claro com interfaces
2. o `any` saiu de cena e o retorno ficou explícito
3. a transformação foi separada em uma função pequena, o que melhora leitura e reaproveitamento
4. a intenção do código ficou mais evidente com nomes melhores
5. o fluxo ficou mais declarativo usando `filter` e `map`

Na prática, isso reduz ambiguidade. Quem lê o código entende mais rápido o que entra, o que sai e qual é a responsabilidade de cada trecho.

## 4. Função genérica de filtro e paginação

Outro ponto pedido no teste é a criação de uma função genérica para filtrar e paginar dados. Aqui o mais importante é manter flexibilidade sem perder clareza.

Minha proposta seria esta:

```ts
interface ResultadoPaginado<T> {
	itens: T[];
	total: number;
	paginaAtual: number;
	itensPorPagina: number;
	totalPaginas: number;
}

function filtrarEPaginar<T>(
	itens: T[],
	filtro: (item: T) => boolean,
	paginaAtual: number,
	itensPorPagina: number
): ResultadoPaginado<T> {
	const paginaSegura = Math.max(1, paginaAtual);
	const limiteSeguro = Math.max(1, itensPorPagina);

	const itensFiltrados = itens.filter(filtro);
	const total = itensFiltrados.length;
	const totalPaginas = Math.max(1, Math.ceil(total / limiteSeguro));
	const inicio = (paginaSegura - 1) * limiteSeguro;
	const fim = inicio + limiteSeguro;

	return {
		itens: itensFiltrados.slice(inicio, fim),
		total,
		paginaAtual: paginaSegura,
		itensPorPagina: limiteSeguro,
		totalPaginas
	};
}
```

## 5. Exemplo de uso

```ts
interface Produto {
	id: number;
	nome: string;
	categoria: string;
	preco: number;
}

const produtos: Produto[] = [
	{ id: 1, nome: 'Notebook', categoria: 'Eletrônicos', preco: 3500 },
	{ id: 2, nome: 'Mouse', categoria: 'Eletrônicos', preco: 120 },
	{ id: 3, nome: 'Cadeira', categoria: 'Móveis', preco: 900 },
	{ id: 4, nome: 'Teclado', categoria: 'Eletrônicos', preco: 250 },
	{ id: 5, nome: 'Mesa', categoria: 'Móveis', preco: 700 }
];

const resultado = filtrarEPaginar(
	produtos,
	(produto) => produto.categoria === 'Eletrônicos',
	1,
	2
);
```

Nesse caso, o retorno viria tipado como `ResultadoPaginado<Produto>`, o que facilita bastante o uso posterior no código e evita suposição solta sobre estrutura de dados.

## 6. Por que essa abordagem faz sentido

Eu seguiria esse caminho porque ele equilibra bem simplicidade com qualidade.

1. a tipagem ajuda a prevenir erro cedo
2. o código fica mais fácil de manter
3. a função genérica pode ser reaproveitada em outros cenários
4. a leitura fica mais direta, sem excesso de complexidade

Em resumo, a intenção aqui não é sofisticar demais a solução, e sim deixar o código confiável, limpo e com responsabilidades bem separadas. Para esse tipo de desafio, eu considero que esse é o ponto mais importante.
