import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MotivoDialog } from './motivo-dialog';

describe('MotivoDialog', () => {
  let component: MotivoDialog;
  let fixture: ComponentFixture<MotivoDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MotivoDialog],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: MatDialogRef, useValue: { close: () => undefined } },
        { provide: MAT_DIALOG_DATA, useValue: { titulo: 'Prueba', etiqueta: 'Motivo' } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MotivoDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
