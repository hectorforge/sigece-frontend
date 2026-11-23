import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EstudiantePerfil } from './estudiante-perfil';

describe('EstudiantePerfil', () => {
  let component: EstudiantePerfil;
  let fixture: ComponentFixture<EstudiantePerfil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstudiantePerfil],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EstudiantePerfil);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
