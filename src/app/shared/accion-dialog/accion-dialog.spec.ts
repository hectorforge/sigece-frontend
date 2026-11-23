import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AccionDialog } from './accion-dialog';

describe('AccionDialog', () => {
  let component: AccionDialog;
  let fixture: ComponentFixture<AccionDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccionDialog],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: MatDialogRef, useValue: { close: () => undefined } },
        { provide: MAT_DIALOG_DATA, useValue: { titulo: 'Prueba', campos: [] } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AccionDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
