import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AsignarResponsableDialog } from './asignar-responsable-dialog';

describe('AsignarResponsableDialog', () => {
  let component: AsignarResponsableDialog;
  let fixture: ComponentFixture<AsignarResponsableDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsignarResponsableDialog],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: MatDialogRef, useValue: { close: () => undefined } },
        { provide: MAT_DIALOG_DATA, useValue: { esReasignacion: false } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AsignarResponsableDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
