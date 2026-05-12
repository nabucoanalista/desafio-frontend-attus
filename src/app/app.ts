import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { TipoTelefone, User, UserFormValue } from './users/user.model';
import { UsersService } from './users/users.service';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly usersService = inject(UsersService);

  protected readonly users = signal<User[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');
  protected readonly modalErrorMessage = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly isModalOpen = signal(false);
  protected readonly editingUserId = signal<number | null>(null);
  protected readonly phoneTypes: TipoTelefone[] = ['Celular', 'Fixo', 'Comercial'];
  protected readonly userForm = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    cpf: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    telefone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    tipoTelefone: new FormControl<TipoTelefone>('Celular', { nonNullable: true })
  });

  ngOnInit(): void {
    this.loadUsers();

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
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((users) => {
        this.users.set(users);
        this.loading.set(false);
      });
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.usersService
      .listUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => {
          this.users.set(users);
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set('Não foi possível carregar os usuários.');
          this.loading.set(false);
        }
      });
  }

  protected get modalTitle(): string {
    return this.editingUserId() === null ? 'Novo usuário' : 'Editar usuário';
  }

  protected startNewUser(): void {
    this.editingUserId.set(null);
    this.userForm.reset(this.getEmptyFormValue());
    this.userForm.markAsPristine();
    this.userForm.markAsUntouched();
    this.modalErrorMessage.set('');
    this.isModalOpen.set(true);
  }

  protected startEditUser(user: User): void {
    this.editingUserId.set(user.id);
    this.userForm.reset({
      nome: user.nome,
      email: user.email,
      cpf: this.formatCpf(user.cpf),
      telefone: this.formatPhone(user.telefone),
      tipoTelefone: user.tipoTelefone
    });
    this.userForm.markAsPristine();
    this.userForm.markAsUntouched();
    this.modalErrorMessage.set('');
    this.isModalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalErrorMessage.set('');
    this.isModalOpen.set(false);
  }

  protected saveUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const formValue = this.getFormValue();
    const editingUserId = this.editingUserId();

    this.isSubmitting.set(true);
    this.modalErrorMessage.set('');

    const request$ = editingUserId === null
      ? this.usersService.createUser(formValue)
      : this.usersService.updateUser(editingUserId, formValue);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.closeModal();
        this.refreshUsers();
      },
      error: () => {
        this.isSubmitting.set(false);
        this.modalErrorMessage.set('Não foi possível salvar os dados do usuário.');
      }
    });
  }

  protected hasError(fieldName: keyof UserFormValue): boolean {
    const control = this.userForm.controls[fieldName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected onCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formattedValue = this.formatCpf(input.value);

    this.userForm.controls.cpf.setValue(formattedValue, { emitEvent: false });
    input.value = formattedValue;
  }

  protected onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formattedValue = this.formatPhone(input.value);

    this.userForm.controls.telefone.setValue(formattedValue, { emitEvent: false });
    input.value = formattedValue;
  }

  protected getErrorMessage(fieldName: keyof UserFormValue): string {
    const control = this.userForm.controls[fieldName];

    if (control.hasError('required')) {
      return 'Este campo é obrigatório.';
    }

    if (fieldName === 'email' && control.hasError('email')) {
      return 'Digite um e-mail válido.';
    }

    return 'Campo inválido.';
  }

  private getEmptyFormValue(): UserFormValue {
    return {
      nome: '',
      email: '',
      cpf: '',
      telefone: '',
      tipoTelefone: 'Celular'
    };
  }

  private getFormValue(): UserFormValue {
    return {
      nome: this.userForm.controls.nome.value.trim(),
      email: this.userForm.controls.email.value.trim(),
      cpf: this.formatCpf(this.userForm.controls.cpf.value),
      telefone: this.formatPhone(this.userForm.controls.telefone.value),
      tipoTelefone: this.userForm.controls.tipoTelefone.value
    };
  }

  private formatCpf(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length <= 3) {
      return digits;
    }

    if (digits.length <= 6) {
      return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    }

    if (digits.length <= 9) {
      return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    }

    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }

  private formatPhone(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length <= 2) {
      return digits;
    }

    if (digits.length <= 6) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }

    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }

    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  private refreshUsers(): void {
    const searchTerm = this.searchControl.value.trim();

    this.loading.set(true);
    this.errorMessage.set('');

    const request$ = searchTerm ? this.usersService.searchUsers(searchTerm) : this.usersService.listUsers();

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Não foi possível atualizar a lista de usuários.');
        this.loading.set(false);
      }
    });
  }
}
