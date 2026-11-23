import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AsignarApoderado } from './asignar-apoderado';

describe('AsignarApoderado', () => {
  let component: AsignarApoderado;
  let fixture: ComponentFixture<AsignarApoderado>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsignarApoderado],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: MatDialogRef, useValue: { close: () => undefined } },
        { provide: MAT_DIALOG_DATA, useValue: { estudianteId: 1, tienePrincipal: false } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AsignarApoderado);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
