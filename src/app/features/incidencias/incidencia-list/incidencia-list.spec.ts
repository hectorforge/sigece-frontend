import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IncidenciaList } from './incidencia-list';

describe('IncidenciaList', () => {
  let component: IncidenciaList;
  let fixture: ComponentFixture<IncidenciaList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidenciaList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(IncidenciaList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
