import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { User, UserFormValue } from './user.model';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      nome: 'Ana Souza',
      email: 'ana.souza@email.com',
      cpf: '123.456.789-01',
      telefone: '(11) 98765-4321',
      tipoTelefone: 'Celular'
    },
    {
      id: 2,
      nome: 'Bruno Lima',
      email: 'bruno.lima@email.com',
      cpf: '234.567.890-12',
      telefone: '(21) 3344-5566',
      tipoTelefone: 'Fixo'
    },
    {
      id: 3,
      nome: 'Carla Mendes',
      email: 'carla.mendes@email.com',
      cpf: '345.678.901-23',
      telefone: '(31) 99888-7766',
      tipoTelefone: 'Celular'
    },
    {
      id: 4,
      nome: 'Diego Alves',
      email: 'diego.alves@email.com',
      cpf: '456.789.012-34',
      telefone: '(41) 4002-8922',
      tipoTelefone: 'Comercial'
    },
    {
      id: 5,
      nome: 'Fernanda Rocha',
      email: 'fernanda.rocha@email.com',
      cpf: '567.890.123-45',
      telefone: '(51) 99911-2233',
      tipoTelefone: 'Celular'
    },
    {
      id: 6,
      nome: 'Gustavo Martins',
      email: 'gustavo.martins@email.com',
      cpf: '678.901.234-56',
      telefone: '(61) 3232-4545',
      tipoTelefone: 'Comercial'
    }
  ];

  listUsers(): Observable<User[]> {
    return of(this.cloneUsers(this.users)).pipe(delay(600));
  }

  searchUsers(term: string): Observable<User[]> {
    const normalizedTerm = term.trim().toLowerCase();

    const filteredUsers = !normalizedTerm
      ? this.users
      : this.users.filter((user) => user.nome.toLowerCase().includes(normalizedTerm));

    return of(this.cloneUsers(filteredUsers)).pipe(delay(400));
  }

  createUser(data: UserFormValue): Observable<User> {
    const nextId = Math.max(...this.users.map((user) => user.id), 0) + 1;
    const newUser: User = { id: nextId, ...data };

    this.users = [...this.users, newUser];

    return of({ ...newUser }).pipe(delay(300));
  }

  updateUser(id: number, data: UserFormValue): Observable<User> {
    const currentUser = this.users.find((user) => user.id === id);

    if (!currentUser) {
      return throwError(() => new Error('Usuário não encontrado.'));
    }

    const updatedUser: User = { ...currentUser, ...data };

    this.users = this.users.map((user) => (user.id === id ? updatedUser : user));

    return of({ ...updatedUser }).pipe(delay(300));
  }

  private cloneUsers(users: User[]): User[] {
    return users.map((user) => ({ ...user }));
  }
}
