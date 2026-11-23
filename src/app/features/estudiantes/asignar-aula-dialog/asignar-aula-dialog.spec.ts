import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AsignarAulaDialog } from './asignar-aula-dialog';

describe('AsignarAulaDialog', () => {
  let component: AsignarAulaDialog;
  let fixture: ComponentFixture<AsignarAulaDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsignarAulaDialog],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: MatDialogRef, useValue: { close: () => undefined } },
        { provide: MAT_DIALOG_DATA, useValue: {
  id: 1, codigoSiagie: '2026SC1A01', nombres: 'Ana', apellidos: 'Quispe',
  fechaNacimiento: '2012-05-01', aulaId: 1, nivel: 'SECUNDARIA', grado: '1',
  seccion: 'A', anioEscolar: 2026, activo: true, createdAt: '2026-01-01T00:00:00Z',
} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AsignarAulaDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
