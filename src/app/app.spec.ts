import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title and initial user list', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await wait(650);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Usuários');
    expect(compiled.querySelectorAll('.user-card').length).toBe(6);
    expect(compiled.textContent).toContain('Ana Souza');
  });

  it('should filter users by name', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await wait(650);
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector('#busca-usuarios') as HTMLInputElement;
    searchInput.value = 'Diego';
    searchInput.dispatchEvent(new Event('input'));

    await wait(750);
    fixture.detectChanges();

    const cards = Array.from(fixture.nativeElement.querySelectorAll('.user-card h2')).map((element) =>
      (element as HTMLElement).textContent?.trim()
    );

    expect(cards).toEqual(['Diego Alves']);
  });

  it('should show validation message for invalid email', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await wait(650);
    fixture.detectChanges();

    const newUserButton = fixture.nativeElement.querySelector('.search-actions .primary-button') as HTMLButtonElement;
    newUserButton.click();
    fixture.detectChanges();

    const emailInput = fixture.nativeElement.querySelector('input[formcontrolname="email"]') as HTMLInputElement;
    emailInput.value = 'email-invalido';
    emailInput.dispatchEvent(new Event('input'));
    emailInput.dispatchEvent(new Event('blur'));

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Digite um e-mail válido.');
    const saveButton = fixture.nativeElement.querySelector('.modal-actions .primary-button') as HTMLButtonElement;
    expect(saveButton.disabled).toBe(true);
  });

  it('should create a new user with formatted cpf and phone', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await wait(650);
    fixture.detectChanges();

    const newUserButton = fixture.nativeElement.querySelector('.search-actions .primary-button') as HTMLButtonElement;
    newUserButton.click();
    fixture.detectChanges();

    fillInput(fixture, 'nome', 'Cicero Ibercson');
    fillInput(fixture, 'email', 'ibercson@gmail.com');
    fillInput(fixture, 'cpf', '77755599933');
    fillInput(fixture, 'telefone', '88988831911');

    fixture.detectChanges();

    const saveButton = fixture.nativeElement.querySelector('.modal-actions .primary-button') as HTMLButtonElement;
    saveButton.click();

    await wait(950);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.modal')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Cicero Ibercson');
    expect(fixture.nativeElement.textContent).toContain('777.555.999-33');
    expect(fixture.nativeElement.textContent).toContain('(88) 98883-1911');
  });

  it('should edit an existing user', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await wait(650);
    fixture.detectChanges();

    const editButtons = fixture.nativeElement.querySelectorAll('.secondary-button');
    (editButtons[0] as HTMLButtonElement).click();
    fixture.detectChanges();

    fillInput(fixture, 'nome', 'Ana Paula Souza');
    fixture.detectChanges();

    const saveButton = fixture.nativeElement.querySelector('.modal-actions .primary-button') as HTMLButtonElement;
    saveButton.click();

    await wait(950);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Ana Paula Souza');
    expect(fixture.nativeElement.textContent).not.toContain('Ana Souza');
  });
});

function fillInput(fixture: { nativeElement: HTMLElement; detectChanges: () => void }, controlName: string, value: string): void {
  const input = fixture.nativeElement.querySelector(`input[formcontrolname="${controlName}"]`) as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();
}

function wait(time: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, time));
}
