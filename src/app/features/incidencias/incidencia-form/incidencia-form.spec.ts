import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IncidenciaForm } from './incidencia-form';

describe('IncidenciaForm', () => {
  let component: IncidenciaForm;
  let fixture: ComponentFixture<IncidenciaForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidenciaForm],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(IncidenciaForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
