import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AsignarTutorAula } from './asignar-tutor-aula';

describe('AsignarTutorAula', () => {
  let component: AsignarTutorAula;
  let fixture: ComponentFixture<AsignarTutorAula>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsignarTutorAula],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: MatDialogRef, useValue: { close: () => undefined } },
        { provide: MAT_DIALOG_DATA, useValue: {
  id: 1, nivel: 'SECUNDARIA', grado: '1', seccion: 'A', anioEscolar: 2026,
  tutorId: null, tutorNombreCompleto: null, tutorDni: null, activo: true,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AsignarTutorAula);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
