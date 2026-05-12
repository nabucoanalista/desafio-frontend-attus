export type TipoTelefone = 'Celular' | 'Fixo' | 'Comercial';

export interface User {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
  tipoTelefone: TipoTelefone;
}

export type UserFormValue = Omit<User, 'id'>;
