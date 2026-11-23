import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IncidenciaDetalle } from './incidencia-detalle';

describe('IncidenciaDetalle', () => {
  let component: IncidenciaDetalle;
  let fixture: ComponentFixture<IncidenciaDetalle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidenciaDetalle],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(IncidenciaDetalle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
