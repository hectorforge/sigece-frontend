import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TipoIncidenciaList } from './tipo-incidencia-list';

describe('TipoIncidenciaList', () => {
  let component: TipoIncidenciaList;
  let fixture: ComponentFixture<TipoIncidenciaList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TipoIncidenciaList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TipoIncidenciaList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
