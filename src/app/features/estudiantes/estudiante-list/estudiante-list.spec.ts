import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EstudianteList } from './estudiante-list';

describe('EstudianteList', () => {
  let component: EstudianteList;
  let fixture: ComponentFixture<EstudianteList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstudianteList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EstudianteList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
